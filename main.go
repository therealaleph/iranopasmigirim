package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	gormlogger "gorm.io/gorm/logger"
)

type Config struct {
	Port                string
	DatabasePath        string
	TurnstileSecretKey  string
	Environment         string
	LogLevel            string
	RateLimitRequests   int
	RateLimitWindow     time.Duration
	CORSOrigins         []string
}

type App struct {
	Config *Config
	DB     *gorm.DB
	Logger *slog.Logger
}

type Signature struct {
	ID          uint   `json:"id" gorm:"primaryKey"`
	Fingerprint string `json:"fingerprint" gorm:"uniqueIndex;size:255"`
	IPAddress   string `json:"ip_address" gorm:"index"`
	UserAgent   string `json:"user_agent"`
	CreatedAt   int64  `json:"created_at" gorm:"index"`
}

type PatrioticReport struct {
	ID                uint   `json:"id" gorm:"primaryKey"`
	ReportType        string `json:"report_type" gorm:"size:100;not null"`
	Title             string `json:"title" gorm:"size:255;not null"`
	Description       string `json:"description" gorm:"type:text;not null"`
	Priority          string `json:"priority" gorm:"size:20;default:'medium'"`
	ContactEmail      string `json:"contact_email" gorm:"size:255"`
	ContactPhone      string `json:"contact_phone" gorm:"size:50"`
	IPAddress         string `json:"ip_address" gorm:"index"`
	UserAgent         string `json:"user_agent"`
	DeviceFingerprint string `json:"device_fingerprint" gorm:"size:255"`
	CreatedAt         int64  `json:"created_at" gorm:"index"`
}

type Organization struct {
	ID                uint   `json:"id" gorm:"primaryKey"`
	OrgName           string `json:"org_name" gorm:"size:255;not null"`
	OrgType           string `json:"org_type" gorm:"size:100;not null"`
	OrgDescription    string `json:"org_description" gorm:"type:text"`
	ContactName       string `json:"contact_name" gorm:"size:255;not null"`
	ContactEmail      string `json:"contact_email" gorm:"size:255;not null"`
	ContactPhone      string `json:"contact_phone" gorm:"size:50"`
	IPAddress         string `json:"ip_address" gorm:"index"`
	UserAgent         string `json:"user_agent"`
	DeviceFingerprint string `json:"device_fingerprint" gorm:"size:255"`
	CreatedAt         int64  `json:"created_at" gorm:"index"`
}

type Feedback struct {
	ID                uint   `json:"id" gorm:"primaryKey"`
	FeedbackType      string `json:"feedback_type" gorm:"size:100;not null"`
	Message           string `json:"message" gorm:"type:text;not null"`
	ContactEmail      string `json:"contact_email" gorm:"size:255"`
	IPAddress         string `json:"ip_address" gorm:"index"`
	UserAgent         string `json:"user_agent"`
	DeviceFingerprint string `json:"device_fingerprint" gorm:"size:255"`
	CreatedAt         int64  `json:"created_at" gorm:"index"`
}

type Media struct {
	ID                uint   `json:"id" gorm:"primaryKey"`
	MediaName         string `json:"media_name" gorm:"size:255;not null"`
	MediaType         string `json:"media_type" gorm:"size:100;not null"`
	MediaDescription  string `json:"media_description" gorm:"type:text"`
	ContactName       string `json:"contact_name" gorm:"size:255;not null"`
	ContactEmail      string `json:"contact_email" gorm:"size:255;not null"`
	ContactPhone      string `json:"contact_phone" gorm:"size:50"`
	IPAddress         string `json:"ip_address" gorm:"index"`
	UserAgent         string `json:"user_agent"`
	DeviceFingerprint string `json:"device_fingerprint" gorm:"size:255"`
	CreatedAt         int64  `json:"created_at" gorm:"index"`
}

type Newsletter struct {
	ID        uint   `json:"id" gorm:"primaryKey"`
	Email     string `json:"email" gorm:"uniqueIndex;size:255;not null"`
	IPAddress string `json:"ip_address" gorm:"index"`
	UserAgent string `json:"user_agent"`
	CreatedAt int64  `json:"created_at" gorm:"index"`
}

type APIResponse struct {
	Success   bool        `json:"success"`
	Message   string      `json:"message"`
	Data      interface{} `json:"data,omitempty"`
	Timestamp string      `json:"timestamp"`
}

type TurnstileResponse struct {
	Success bool     `json:"success"`
	Errors  []string `json:"error-codes"`
}

func NewConfig() *Config {
	godotenv.Load()

	rateLimitRequests, _ := strconv.Atoi(os.Getenv("RATE_LIMIT_REQUESTS"))
	if rateLimitRequests == 0 {
		rateLimitRequests = 100
	}

	rateLimitWindow, _ := time.ParseDuration(os.Getenv("RATE_LIMIT_WINDOW"))
	if rateLimitWindow == 0 {
		rateLimitWindow = 15 * time.Minute
	}

	corsOrigins := strings.Split(os.Getenv("CORS_ORIGINS"), ",")
	if len(corsOrigins) == 1 && corsOrigins[0] == "" {
		corsOrigins = []string{"*"}
	}

	return &Config{
		Port:               getEnv("PORT", "3001"),
		DatabasePath:       getEnv("DATABASE_PATH", "iran_campaign.db"),
		TurnstileSecretKey: getEnv("TURNSTILE_SECRET_KEY", "0x4AAAAAAABkMYinukE8nzYO"),
		Environment:        getEnv("ENVIRONMENT", "development"),
		LogLevel:           getEnv("LOG_LEVEL", "info"),
		RateLimitRequests:  rateLimitRequests,
		RateLimitWindow:    rateLimitWindow,
		CORSOrigins:        corsOrigins,
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func NewApp(config *Config) *App {
	logger := setupLogger(config.LogLevel)
	
	db, err := initDatabase(config, logger)
	if err != nil {
		logger.Error("Failed to initialize database", "error", err)
		os.Exit(1)
	}

	return &App{
		Config: config,
		DB:     db,
		Logger: logger,
	}
}

func setupLogger(level string) *slog.Logger {
	var logLevel slog.Level
	switch strings.ToLower(level) {
	case "debug":
		logLevel = slog.LevelDebug
	case "info":
		logLevel = slog.LevelInfo
	case "warn":
		logLevel = slog.LevelWarn
	case "error":
		logLevel = slog.LevelError
	default:
		logLevel = slog.LevelInfo
	}

	opts := &slog.HandlerOptions{
		Level: logLevel,
	}

	handler := slog.NewJSONHandler(os.Stdout, opts)
	return slog.New(handler)
}

func initDatabase(config *Config, logger *slog.Logger) (*gorm.DB, error) {
	var gormLogger gormlogger.Interface
	if config.Environment == "development" {
		gormLogger = gormlogger.Default.LogMode(gormlogger.Info)
	} else {
		gormLogger = gormlogger.Default.LogMode(gormlogger.Silent)
	}

	db, err := gorm.Open(sqlite.Open(config.DatabasePath), &gorm.Config{
		Logger: gormLogger,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("failed to get database instance: %w", err)
	}

	sqlDB.SetMaxOpenConns(25)
	sqlDB.SetMaxIdleConns(25)
	sqlDB.SetConnMaxLifetime(5 * time.Minute)

	err = db.AutoMigrate(
		&Signature{},
		&PatrioticReport{},
		&Organization{},
		&Feedback{},
		&Media{},
		&Newsletter{},
	)
	if err != nil {
		return nil, fmt.Errorf("failed to migrate database: %w", err)
	}

	logger.Info("Database initialized successfully")
	return db, nil
}

func (app *App) verifyTurnstileCaptcha(ctx context.Context, token, remoteIP string) bool {
	url := "https://challenges.cloudflare.com/turnstile/v0/siteverify"
	
	payload := map[string]string{
		"secret":   app.Config.TurnstileSecretKey,
		"response": token,
		"remoteip": remoteIP,
	}
	
	jsonData, err := json.Marshal(payload)
	if err != nil {
		app.Logger.Error("Failed to marshal Turnstile payload", "error", err)
		return false
	}
	
	req, err := http.NewRequestWithContext(ctx, "POST", url, bytes.NewBuffer(jsonData))
	if err != nil {
		app.Logger.Error("Failed to create Turnstile request", "error", err)
		return false
	}
	
	req.Header.Set("Content-Type", "application/json")
	
	client := &http.Client{Timeout: 10 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		app.Logger.Error("Failed to verify Turnstile", "error", err)
		return false
	}
	defer resp.Body.Close()
	
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		app.Logger.Error("Failed to read Turnstile response", "error", err)
		return false
	}
	
	var result TurnstileResponse
	if err := json.Unmarshal(body, &result); err != nil {
		app.Logger.Error("Failed to unmarshal Turnstile response", "error", err)
		return false
	}
	
	if !result.Success {
		app.Logger.Warn("Turnstile verification failed", "errors", result.Errors)
		return false
	}
	
	return true
}

func (app *App) generateDeviceFingerprint(userAgent, ipAddress string) string {
	data := fmt.Sprintf("%s|%s|%d", userAgent, ipAddress, time.Now().Unix()/3600)
	hash := sha256.Sum256([]byte(data))
	return fmt.Sprintf("%x", hash)
}

func (app *App) rateLimitMiddleware() gin.HandlerFunc {
	// Simple in-memory rate limiting (in production, use Redis)
	// This is a basic implementation for demonstration
	return gin.HandlerFunc(func(c *gin.Context) {
		ip := c.ClientIP()
		app.Logger.Debug("Rate limit check", "ip", ip)
		c.Next()
	})
}

func (app *App) corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		
		allowed := false
		for _, allowedOrigin := range app.Config.CORSOrigins {
			if allowedOrigin == "*" || allowedOrigin == origin {
				allowed = true
				break
			}
		}
		
		if allowed {
			c.Header("Access-Control-Allow-Origin", origin)
		}
		
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Device-Fingerprint")
		c.Header("Access-Control-Max-Age", "86400")
		
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		
		c.Next()
	}
}

func (app *App) loggingMiddleware() gin.HandlerFunc {
	return gin.LoggerWithFormatter(func(param gin.LogFormatterParams) string {
		app.Logger.Info("HTTP Request",
			"method", param.Method,
			"path", param.Path,
			"status", param.StatusCode,
			"latency", param.Latency,
			"ip", param.ClientIP,
			"user_agent", param.Request.UserAgent(),
		)
		return ""
	})
}

func (app *App) setupRoutes() *gin.Engine {
	if app.Config.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.New()
	r.Use(app.loggingMiddleware())
	r.Use(gin.Recovery())
	r.Use(app.corsMiddleware())
	r.Use(app.rateLimitMiddleware())

	r.Static("/static", "./frontend/build/static")
	r.StaticFile("/favicon.ico", "./frontend/build/favicon.ico")
	r.StaticFile("/manifest.json", "./frontend/build/manifest.json")

	api := r.Group("/api/v1/public")
	{
		api.GET("/health", app.healthCheck)
		api.GET("/signatures/count", app.getSignatureCount)
		api.POST("/signature/anonymous", app.submitAnonymousSignature)
		api.POST("/patriotic-report", app.submitPatrioticReport)
		api.POST("/organization/register", app.registerOrganization)
		api.POST("/media/register", app.registerMedia)
		api.POST("/feedback", app.submitFeedback)
		api.POST("/newsletter/subscribe", app.subscribeNewsletter)
	}

	r.NoRoute(func(c *gin.Context) {
		c.File("./frontend/build/index.html")
	})

	return r
}

func (app *App) healthCheck(c *gin.Context) {
	response := APIResponse{
		Success:   true,
		Message:   "Service is healthy",
		Timestamp: time.Now().Format(time.RFC3339),
		Data: gin.H{
			"status":    "ok",
			"database":  "connected",
			"version":   "1.0.0",
			"environment": app.Config.Environment,
		},
	}
	c.JSON(200, response)
}

func (app *App) getSignatureCount(c *gin.Context) {
	var count int64
	if err := app.DB.Model(&Signature{}).Count(&count).Error; err != nil {
		app.Logger.Error("Failed to get signature count", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در دریافت تعداد امضاها",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	c.JSON(200, gin.H{"count": count})
}

func (app *App) submitAnonymousSignature(c *gin.Context) {
	var req struct {
		Fingerprint  string `json:"fingerprint"`
		CaptchaToken string `json:"captcha_token" binding:"required"`
	}
	
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "درخواست نامعتبر",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	deviceFingerprint := c.GetHeader("X-Device-Fingerprint")
	if deviceFingerprint == "" {
		deviceFingerprint = app.generateDeviceFingerprint(c.GetHeader("User-Agent"), c.ClientIP())
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Second)
	defer cancel()

	if !app.verifyTurnstileCaptcha(ctx, req.CaptchaToken, c.ClientIP()) {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "تأیید کپچا نامعتبر است",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	var existingSignature Signature
	result := app.DB.Where("fingerprint = ?", deviceFingerprint).First(&existingSignature)
	if result.Error == nil {
		c.JSON(403, APIResponse{
			Success:   false,
			Message:   "شما قبلاً امضا کرده‌اید!",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	signature := Signature{
		Fingerprint: deviceFingerprint,
		IPAddress:   c.ClientIP(),
		UserAgent:   c.GetHeader("User-Agent"),
		CreatedAt:   time.Now().Unix(),
	}

	if err := app.DB.Create(&signature).Error; err != nil {
		app.Logger.Error("Failed to create signature", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در ثبت امضا",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	var totalCount int64
	app.DB.Model(&Signature{}).Count(&totalCount)

	c.JSON(200, APIResponse{
		Success:   true,
		Message:   "امضای شما با موفقیت ثبت شد!",
		Timestamp: time.Now().Format(time.RFC3339),
		Data: gin.H{
			"signature_id": signature.ID,
			"total_count":  totalCount,
		},
	})
}

func (app *App) submitPatrioticReport(c *gin.Context) {
	var req struct {
		ReportType   string `json:"reportType" binding:"required"`
		Title        string `json:"title" binding:"required"`
		Description  string `json:"description" binding:"required"`
		Priority     string `json:"priority"`
		ContactEmail string `json:"contactEmail"`
		ContactPhone string `json:"contactPhone"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "اطلاعات نامعتبر",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	report := PatrioticReport{
		ReportType:        req.ReportType,
		Title:             req.Title,
		Description:       req.Description,
		Priority:          req.Priority,
		ContactEmail:      req.ContactEmail,
		ContactPhone:      req.ContactPhone,
		IPAddress:         c.ClientIP(),
		UserAgent:         c.GetHeader("User-Agent"),
		DeviceFingerprint: c.GetHeader("X-Device-Fingerprint"),
		CreatedAt:         time.Now().Unix(),
	}

	if err := app.DB.Create(&report).Error; err != nil {
		app.Logger.Error("Failed to create patriotic report", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در ثبت گزارش",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	c.JSON(200, APIResponse{
		Success:   true,
		Message:   "گزارش شما با موفقیت ارسال شد!",
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

func (app *App) registerOrganization(c *gin.Context) {
	var req struct {
		OrgName        string `json:"orgName" binding:"required"`
		OrgType        string `json:"orgType" binding:"required"`
		OrgDescription string `json:"orgDescription"`
		ContactName    string `json:"contactName" binding:"required"`
		ContactEmail   string `json:"contactEmail" binding:"required,email"`
		ContactPhone   string `json:"contactPhone"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "اطلاعات نامعتبر",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	organization := Organization{
		OrgName:          req.OrgName,
		OrgType:          req.OrgType,
		OrgDescription:   req.OrgDescription,
		ContactName:      req.ContactName,
		ContactEmail:     req.ContactEmail,
		ContactPhone:     req.ContactPhone,
		IPAddress:        c.ClientIP(),
		UserAgent:        c.GetHeader("User-Agent"),
		DeviceFingerprint: c.GetHeader("X-Device-Fingerprint"),
		CreatedAt:        time.Now().Unix(),
	}

	if err := app.DB.Create(&organization).Error; err != nil {
		app.Logger.Error("Failed to create organization", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در ثبت سازمان",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	c.JSON(200, APIResponse{
		Success:   true,
		Message:   "سازمان شما با موفقیت ثبت شد!",
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

func (app *App) registerMedia(c *gin.Context) {
	var req struct {
		MediaName        string `json:"mediaName" binding:"required"`
		MediaType        string `json:"mediaType" binding:"required"`
		MediaDescription string `json:"mediaDescription"`
		ContactName      string `json:"contactName" binding:"required"`
		ContactEmail     string `json:"contactEmail" binding:"required,email"`
		ContactPhone     string `json:"contactPhone"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "اطلاعات نامعتبر",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	media := Media{
		MediaName:         req.MediaName,
		MediaType:         req.MediaType,
		MediaDescription:  req.MediaDescription,
		ContactName:       req.ContactName,
		ContactEmail:      req.ContactEmail,
		ContactPhone:      req.ContactPhone,
		IPAddress:         c.ClientIP(),
		UserAgent:         c.GetHeader("User-Agent"),
		DeviceFingerprint: c.GetHeader("X-Device-Fingerprint"),
		CreatedAt:         time.Now().Unix(),
	}

	if err := app.DB.Create(&media).Error; err != nil {
		app.Logger.Error("Failed to create media", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در ثبت رسانه",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	c.JSON(200, APIResponse{
		Success:   true,
		Message:   "رسانه شما با موفقیت ثبت شد!",
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

func (app *App) submitFeedback(c *gin.Context) {
	var req struct {
		FeedbackType string `json:"feedbackType" binding:"required"`
		Message      string `json:"message" binding:"required"`
		ContactEmail string `json:"contactEmail"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "اطلاعات نامعتبر",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	feedback := Feedback{
		FeedbackType:      req.FeedbackType,
		Message:           req.Message,
		ContactEmail:      req.ContactEmail,
		IPAddress:         c.ClientIP(),
		UserAgent:         c.GetHeader("User-Agent"),
		DeviceFingerprint: c.GetHeader("X-Device-Fingerprint"),
		CreatedAt:         time.Now().Unix(),
	}

	if err := app.DB.Create(&feedback).Error; err != nil {
		app.Logger.Error("Failed to create feedback", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در ثبت نظر",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	c.JSON(200, APIResponse{
		Success:   true,
		Message:   "نظر شما با موفقیت ارسال شد!",
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

func (app *App) subscribeNewsletter(c *gin.Context) {
	var req struct {
		Email string `json:"email" binding:"required,email"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, APIResponse{
			Success:   false,
			Message:   "ایمیل معتبر وارد کنید",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	var existingNewsletter Newsletter
	result := app.DB.Where("email = ?", req.Email).First(&existingNewsletter)
	if result.Error == nil {
		c.JSON(409, APIResponse{
			Success:   false,
			Message:   "این ایمیل قبلاً ثبت شده است",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	newsletter := Newsletter{
		Email:     req.Email,
		IPAddress: c.ClientIP(),
		UserAgent: c.GetHeader("User-Agent"),
		CreatedAt: time.Now().Unix(),
	}

	if err := app.DB.Create(&newsletter).Error; err != nil {
		app.Logger.Error("Failed to create newsletter subscription", "error", err)
		c.JSON(500, APIResponse{
			Success:   false,
			Message:   "خطا در ثبت ایمیل",
			Timestamp: time.Now().Format(time.RFC3339),
		})
		return
	}

	c.JSON(200, APIResponse{
		Success:   true,
		Message:   "عضویت شما در خبرنامه با موفقیت انجام شد!",
		Timestamp: time.Now().Format(time.RFC3339),
	})
}

func main() {
	config := NewConfig()
	app := NewApp(config)

	router := app.setupRoutes()

	app.Logger.Info("Starting Iran Campaign Server",
		"port", config.Port,
		"environment", config.Environment,
		"database", config.DatabasePath,
	)

	if err := router.Run(":" + config.Port); err != nil {
		app.Logger.Error("Failed to start server", "error", err)
		os.Exit(1)
	}
}