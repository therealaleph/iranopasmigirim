import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import DeviceFingerprint from '../utils/deviceFingerprint';
import toast from 'react-hot-toast';

// Cloudflare Turnstile component
declare global {
  interface Window {
    turnstile: {
      render: (element: string | HTMLElement, options: any) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const SignatureContainer = styled.div`
  background: #1a1a1a;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  border: 1px solid #333;
  max-width: 500px;
  margin: 0 auto;
`;

const SignatureCount = styled.div`
  font-size: 3rem;
  font-weight: 800;
  color: #ff6b35;
  margin-bottom: 1rem;
`;

const SignatureText = styled.p`
  font-size: 1.2rem;
  color: #cccccc;
  margin-bottom: 2rem;
`;

const SignatureButton = styled.button`
  background: linear-gradient(135deg, #ff6b35, #f7931e);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 auto;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(255, 107, 53, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const LoadingSpinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid #ffffff;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  color: #ff6b35;
  margin-top: 1rem;
  font-size: 0.9rem;
`;

const SuccessMessage = styled.div`
  color: #4ade80;
  margin-top: 1rem;
  font-size: 0.9rem;
`;

interface AnonymousSignatureFormProps {
  initialCount?: number;
}

export const AnonymousSignatureForm: React.FC<AnonymousSignatureFormProps> = ({ 
  initialCount = 473427 
}) => {
  const [count, setCount] = useState(initialCount);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaWidgetId, setCaptchaWidgetId] = useState<string | null>(null);

  useEffect(() => {
    fetchSignatureCount();
    loadTurnstile();
  }, []);

  const loadTurnstile = () => {
    if (window.turnstile) {
      const widgetId = window.turnstile.render('#turnstile-widget', {
        sitekey: process.env.REACT_APP_TURNSTILE_SITE_KEY || '0x4AAAAAAABkMYinukE8nzYO', // Test key for development
        theme: 'dark',
        language: 'fa',
        callback: (token: string) => {
          setCaptchaToken(token);
        },
        'expired-callback': () => {
          setCaptchaToken('');
        },
        'error-callback': () => {
          setCaptchaToken('');
        }
      });
      setCaptchaWidgetId(widgetId);
    } else {
      // Load Turnstile script if not already loaded
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.onload = () => {
        const widgetId = window.turnstile.render('#turnstile-widget', {
          sitekey: process.env.REACT_APP_TURNSTILE_SITE_KEY || '0x4AAAAAAABkMYinukE8nzYO', // Test key for development
          theme: 'dark',
          language: 'fa',
          callback: (token: string) => {
            setCaptchaToken(token);
          },
          'expired-callback': () => {
            setCaptchaToken('');
          },
          'error-callback': () => {
            setCaptchaToken('');
          }
        });
        setCaptchaWidgetId(widgetId);
      };
      document.head.appendChild(script);
    }
  };

  const fetchSignatureCount = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/v1/public/signatures/count');
      const data = await response.json();
      if (response.ok) {
        setCount(data.count);
      }
    } catch (error) {
      console.error('Failed to fetch signature count:', error);
    }
  };

  const handleSubmitSignature = async () => {
    if (!captchaToken) {
      setError('لطفاً تأیید کپچا را انجام دهید');
      toast.error('لطفاً تأیید کپچا را انجام دهید');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const deviceFingerprint = DeviceFingerprint.getInstance();
      const result = await deviceFingerprint.submitSignature(captchaToken);

      if (result.success) {
        setSuccess(result.message);
        if (result.count) {
          setCount(result.count);
        }
        toast.success('امضای شما با موفقیت ثبت شد');
        // Reset captcha
        if (captchaWidgetId && window.turnstile) {
          window.turnstile.reset(captchaWidgetId);
        }
        setCaptchaToken('');
      } else {
        setError(result.message);
        toast.error(result.message);
        // Reset captcha on error
        if (captchaWidgetId && window.turnstile) {
          window.turnstile.reset(captchaWidgetId);
        }
        setCaptchaToken('');
      }
    } catch (error) {
      const errorMessage = 'خطا در ثبت امضا';
      setError(errorMessage);
      toast.error(errorMessage);
      // Reset captcha on error
      if (captchaWidgetId && window.turnstile) {
        window.turnstile.reset(captchaWidgetId);
      }
      setCaptchaToken('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SignatureContainer>
      <SignatureCount>{count.toLocaleString('fa-IR')}</SignatureCount>
      <SignatureText>امضا</SignatureText>
      <SignatureText>هم‌اکنون به کارزار «ایران را پس می‌گیریم» بپیوندید</SignatureText>
      
      {/* Captcha Widget */}
      <div style={{ margin: '1rem 0', display: 'flex', justifyContent: 'center' }}>
        <div id="turnstile-widget"></div>
      </div>
      
      <SignatureButton 
        onClick={handleSubmitSignature} 
        disabled={isLoading || success !== '' || !captchaToken}
      >
        {isLoading ? (
          <>
            <LoadingSpinner />
            در حال ثبت...
          </>
        ) : success ? (
          'امضای شما ثبت شد!'
        ) : (
          'ثبت امضای ناشناس'
        )}
      </SignatureButton>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {success && <SuccessMessage>{success}</SuccessMessage>}
    </SignatureContainer>
  );
};
