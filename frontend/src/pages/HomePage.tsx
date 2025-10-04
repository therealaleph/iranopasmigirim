import React, { useState, useEffect } from 'react';
import SignatureCounter from '../components/SignatureCounter';
import './HomePage.css';

const HomePage: React.FC = () => {
  const [signatureCount, setSignatureCount] = useState(489708);

  useEffect(() => {
    fetchSignatureCount();
  }, []);

  const fetchSignatureCount = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/v1/public/signatures/count');
      const data = await response.json();
      setSignatureCount(data.count);
    } catch (error) {
      console.error('Error fetching signature count:', error);
    }
  };

  return (
    <div className="homepage">
      {/* Hero Section with Prince's Video */}
      <section className="hero-section">
        <div className="hero-content">
            <div className="transition-logo">
              <img src="https://via.placeholder.com/200x100/ff6b35/ffffff?text=ایران+را+پس+می+گیریم" alt="لوگوی دوران گذار" />
            </div>
              <div className="hero-cta">
                <button 
                  onClick={() => window.history.pushState({}, '', '/join-campaign'); window.location.reload();}
                  className="cta-link"
                >
                  <span className="cta-text">یکی شویم پیروز می‌شویم!</span>
                  <span className="cta-separator">|</span>
                  <span className="cta-subtext">به «ایران را پس می‌گیریم» بپیوندید</span>
                </button>
              </div>
        </div>
      </section>

      {/* Prince's Message Section */}
      <section className="prince-message">
        <div className="message-header">
          <span className="message-label">پیام شاهزاده رضا پهلوی</span>
          <h2>رونمایی از سامانه "ایران را پس می گیریم"</h2>
        </div>
        <div className="video-container">
          <iframe
            width="100%"
            height="400"
            src="https://www.youtube.com/embed/aFiCtHoaWGQ"
            title="رونمایی از سامانه ایران را پس می گیریم"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
      </section>

      {/* Munich Gathering Section */}
      <section className="munich-gathering">
        <div className="gathering-content">
            <div className="gathering-images">
              <img src="https://via.placeholder.com/300x200/1a2942/ffffff?text=همایش+مونیخ+1" alt="Munich gathering 1" />
              <img src="https://via.placeholder.com/300x200/1a2942/ffffff?text=همایش+مونیخ+2" alt="Munich gathering 2" />
              <div className="gathering-quote">
                <span className="quote-mark">«</span>
                <p>آنچه همه ما را اینجا گرد هم آورده، مهر به میهن، و اهمیتی است که به سرنوشت ایران می‌دهیم.</p>
              </div>
            </div>
            <div className="gathering-description">
              <img src="https://via.placeholder.com/200x100/ff6b35/ffffff?text=Iran+Rising" alt="Iran Rising Logo" />
              <p>"همایش همکاری ملی برای نجات ایران" در مونیخ، نقطه عطفی در تاریخ مبارزات ملی علیه جمهوری اسلامی به شمار می‌رود.</p>
            </div>
        </div>
        <div className="principles">
          <p>حفظ تمامیت ارضی ایران</p>
          <p>پاسداری از آزادی‌های فردی و برابری تمامی شهروندان</p>
          <p>جدایی دین از حکومت</p>
          <p>حق ملت ایران برای تعیین شکل حکومت دموکراتیک آینده خود</p>
        </div>
      </section>

      {/* Signature Section */}
      <section className="signature-section">
        <h3>من هم بیانیه همایش مونیخ را امضا می‌کنم</h3>
        <SignatureCounter 
          count={signatureCount} 
          onCountUpdate={setSignatureCount}
        />
      </section>

      {/* Five Point Program Section */}
      <section className="five-point-program">
        <div className="program-content">
          <div className="program-header">
            <h2>برنامه پنج‌گانه بازپس‌گیری و بازسازی ایران</h2>
            <p>کارزار «ایران را پس می‌گیریم» به رهبری شاهزاده رضا پهلوی برای عبور از جمهوری اسلامی به سوی یک دولت ملی، سکولار و دموکراتیک</p>
            <button 
              onClick={() => window.history.pushState({}, '', '/join-campaign'); window.location.reload();}
              className="join-link"
            >
              پیوستن به «ایران را پس می‌گیریم»
            </button>
          </div>
          <div className="program-points">
            <div className="point">
              <span className="point-number">۱</span>
              <p>فشار حداکثری بر جمهوری اسلامی</p>
            </div>
            <div className="point">
              <span className="point-number">۲</span>
              <p>حمایت حداکثری از مردم ایران</p>
            </div>
            <div className="point">
              <span className="point-number">۳</span>
              <p>ریزش حداکثری از درون رژیم</p>
            </div>
            <div className="point">
              <span className="point-number">۴</span>
              <p>سازماندهی حداکثری ایرانیان</p>
            </div>
            <div className="point">
              <span className="point-number">۵</span>
              <p>پروژه شکوفایی ایران</p>
            </div>
          </div>
        </div>
      </section>

      {/* Prince Reza Pahlavi Section */}
      <section className="prince-section">
        <div className="prince-content">
          <div className="prince-image">
            <img src="https://via.placeholder.com/200x250/ff6b35/ffffff?text=رضا+پهلوی" alt="رضا پهلوی" />
            <p>رهبر خیزش ملی</p>
          </div>
          <div className="prince-info">
            <h2>شاهزاده رضا پهلوی</h2>
            <p>شاهزاده رضا پهلوی بیش از چهار دهه است که در مسیر دستیابی ایران و ایرانی به شکوه ملی، آزادی، برابری حقوقی و سیاسی، و حکومتی دموکراتیک و پاسخگو، تلاش می‌کند. او در این مسیر به عنوان حلقه‌ی وصل ایرانیان آزادی‌خواه عمل می‌کند.</p>
            <button 
              onClick={() => window.history.pushState({}, '', '/prince-reza-pahlavi'); window.location.reload();}
              className="learn-more"
            >
              بیشتر بدانید
            </button>
          </div>
        </div>
      </section>

      {/* Activities Section */}
      <section className="activities-section">
        <div className="activities-header">
          <h2>فعالیت‌ها، رویدادها و اخبار</h2>
          <p>تازه‌ترین‌های کارزار 'ایران را پس می‌گیریم'</p>
        </div>
        <div className="activities-grid">
            <article className="activity-card">
              <a href="/activities/israel-delegation-2025">
                <img src="https://via.placeholder.com/300x200/1a2942/ffffff?text=سفر+به+اسرائیل" alt="سفر هیئت اعزامی شاهزاده رضا پهلوی به اسرائیل" />
                <div className="activity-content">
                  <div className="activity-badge">
                    <span>تازه</span>
                  </div>
                  <h3>سفر هیئت اعزامی شاهزاده رضا پهلوی به اسرائیل</h3>
                  <p>هیئت با رئیس‌جمهور و وزیر علوم، نوآوری و فناوری اسرائیل دیدار کرد</p>
                  <div className="activity-meta">
                    <div className="activity-date">
                      <span>شهریور ۲۵۸۴ (۱۴۰۴)</span>
                    </div>
                    <span className="arrow">→</span>
                  </div>
                </div>
              </a>
            </article>
          <article className="activity-card">
            <a href="/activities/usc-speech-2025">
              <img src="https://via.placeholder.com/300x200/1a2942/ffffff?text=سخنرانی+USC" alt="سخنرانی شاهزاده رضا پهلوی در دانشگاه کالیفرنیای جنوبی" />
              <div className="activity-content">
                <h3>سخنرانی شاهزاده رضا پهلوی در دانشگاه کالیفرنیای جنوبی</h3>
                <p>تأکید بر سرنگونی جمهوری اسلامی به عنوان پیش‌درآمد صلح و ثبات منطقه</p>
                <div className="activity-meta">
                  <div className="activity-date">
                    <span>۲۷ شهریور ۲۵۸۴ (۱۴۰۴)</span>
                  </div>
                  <div className="activity-more">
                    <span>بیشتر</span>
                    <span className="arrow">→</span>
                  </div>
                </div>
              </div>
            </a>
          </article>
          <article className="activity-card">
            <a href="/activities/ipp-team-meeting-2025">
              <img src="https://via.placeholder.com/300x200/1a2942/ffffff?text=پروژه+شکوفایی" alt="دیدار و گفتگوی شاهزاده رضا پهلوی با کارشناسان پروژه شکوفایی ایران" />
              <div className="activity-content">
                <h3>دیدار و گفتگوی شاهزاده رضا پهلوی با کارشناسان پروژه شکوفایی ایران</h3>
                <p>تأکید بر تداوم فعالیت‌ها و گسترش تیم‌های تخصصی</p>
                <div className="activity-meta">
                  <div className="activity-date">
                    <span>مهر ۲۵۸۴ (۱۴۰۴)</span>
                  </div>
                  <div className="activity-more">
                    <span>بیشتر</span>
                    <span className="arrow">→</span>
                  </div>
                </div>
              </div>
            </a>
          </article>
        </div>
        <a href="/activities" className="view-all-activities">
          <button>
            <span>←</span>
            <span>مشاهده همه رویدادها</span>
            <span>→</span>
          </button>
        </a>
      </section>

      {/* Patriotic Reports Section */}
      <section className="patriotic-reports">
        <div className="reports-content">
          <div className="reports-info">
            <div className="reports-badge">
              <span>🔒</span>
              <span>محرمانه و امن</span>
            </div>
            <h2>صدای شما، قدرت انقلاب</h2>
            <p>هر گزارش، هر سند، هر اطلاعات می‌تواند تغییری بزرگ ایجاد کند</p>
            <p>اگر اطلاعات، داده‌ها، اسناد یا گزارشی دارید که می‌تواند برای انقلاب ملی مؤثر باشد، از این کانال امن استفاده کنید</p>
            <div className="security-features">
              <div className="feature">
                <span>🔐</span>
                <span>رمزگذاری کامل</span>
              </div>
              <div className="feature">
                <span>👤</span>
                <span>هویت محفوظ</span>
              </div>
            </div>
                <button 
                  onClick={() => window.history.pushState({}, '', '/patriotic-reports'); window.location.reload();}
                  className="submit-report"
                >
                  <span>📤</span>
                  <span>ارسال گزارش محرمانه</span>
                  <span>→</span>
                </button>
          </div>
          <div className="reports-visual">
            <img src="https://via.placeholder.com/400x300/1a2942/ffffff?text=گزارشات+محرمانه" alt="reports visual" />
            <div className="report-types">
              <div className="type">📁 اسناد</div>
              <div className="type">🔍 اطلاعات</div>
              <div className="type">📊 داده‌ها</div>
              <div className="type">👁️ شهادت</div>
              <div className="type">💰 فساد</div>
              <div className="type">🎯 راهبردی</div>
            </div>
            <div className="security-info">
              <div className="security-text">
                <span>ارتباط امن</span>
                <span>رمزگذاری امن</span>
              </div>
            </div>
          </div>
          <div className="reports-cta">
            <div className="cta-text">
              <span>چرا گزارش شما مهم است</span>
              <span>هر اطلاعاتی می‌تواند سرنوشت‌ساز باشد</span>
            </div>
                <button 
                  onClick={() => window.history.pushState({}, '', '/patriotic-reports'); window.location.reload();}
                  className="learn-more"
                >
                  <span>اطلاعات بیشتر</span>
                  <span>→</span>
                </button>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="video-section">
        <p>Loading video...</p>
        <iframe
          width="100%"
          height="400"
          src="https://www.youtube.com/embed/example"
          title="Campaign Video"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </section>
    </div>
  );
};

export default HomePage;