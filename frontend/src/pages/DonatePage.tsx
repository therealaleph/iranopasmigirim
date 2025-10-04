import React, { useState } from 'react';
import './DonatePage.css';

const DonatePage: React.FC = () => {
  const [donationAmount, setDonationAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [donorInfo, setDonorInfo] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const predefinedAmounts = [25, 50, 100, 250, 500, 1000];

  const handleAmountSelect = (amount: number) => {
    setDonationAmount(amount.toString());
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomAmount(value);
    setDonationAmount(value);
  };

  const handleDonorInfoChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setDonorInfo(prev => ({ ...prev, [name]: value }));
  };

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/v1/public/donation/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(donationAmount),
          donor_name: donorInfo.name,
          donor_email: donorInfo.email,
          donor_phone: donorInfo.phone,
          donor_country: donorInfo.country,
          message: donorInfo.message
        })
      });
      const data = await response.json();

      if (response.ok) {
        showAlert('درخواست حمایت مالی شما ثبت شد. به زودی با شما تماس خواهیم گرفت.', 'success');
        setDonationAmount('');
        setCustomAmount('');
        setDonorInfo({ name: '', email: '', phone: '', country: '', message: '' });
      } else {
        showAlert(data.message || 'خطا در ثبت درخواست', 'error');
      }
    } catch (error) {
      showAlert('خطا در ارسال اطلاعات', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>حمایت مالی</h1>
        <p>با حمایت مالی خود، به پیشبرد اهداف کارزار «ایران را پس می‌گیریم» کمک کنید</p>
      </div>

      <div className="donation-info">
        <h2>چرا حمایت مالی مهم است؟</h2>
        <div className="info-grid">
          <div className="info-card">
            <h3>فعالیت‌های رسانه‌ای</h3>
            <p>تولید محتوا، پوشش اخبار و اطلاع‌رسانی به مردم ایران و جهان</p>
          </div>
          <div className="info-card">
            <h3>رویدادها و همایش‌ها</h3>
            <p>برگزاری کنفرانس‌ها، تظاهرات و رویدادهای مختلف در سراسر جهان</p>
          </div>
          <div className="info-card">
            <h3>حمایت از فعالان</h3>
            <p>کمک به خانواده‌های زندانیان سیاسی و فعالان حقوق بشر</p>
          </div>
          <div className="info-card">
            <h3>تحقیقات و مستندسازی</h3>
            <p>مستندسازی جنایات رژیم و تهیه گزارش‌های حقوق بشری</p>
          </div>
        </div>
      </div>

      <div className="donation-form-section">
        <h2>مبلغ حمایت خود را انتخاب کنید</h2>
        
        {alert && (
          <div className={`alert ${alert.type}`}>
            {alert.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="donation-form">
          <div className="amount-selection">
            <h3>مبلغ حمایت (دلار آمریکا)</h3>
            <div className="amount-buttons">
              {predefinedAmounts.map(amount => (
                <button
                  key={amount}
                  type="button"
                  className={`amount-btn ${donationAmount === amount.toString() ? 'selected' : ''}`}
                  onClick={() => handleAmountSelect(amount)}
                >
                  ${amount}
                </button>
              ))}
            </div>
            <div className="custom-amount">
              <label htmlFor="customAmount">مبلغ دلخواه:</label>
              <input
                type="number"
                id="customAmount"
                value={customAmount}
                onChange={handleCustomAmountChange}
                placeholder="مبلغ دلخواه خود را وارد کنید"
                min="1"
              />
            </div>
          </div>

          <div className="donor-info">
            <h3>اطلاعات شما</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">نام و نام خانوادگی *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={donorInfo.name}
                  onChange={handleDonorInfoChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">ایمیل *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={donorInfo.email}
                  onChange={handleDonorInfoChange}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">شماره تماس</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={donorInfo.phone}
                  onChange={handleDonorInfoChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="country">کشور</label>
                <select
                  id="country"
                  name="country"
                  value={donorInfo.country}
                  onChange={handleDonorInfoChange}
                >
                  <option value="">انتخاب کنید</option>
                  <option value="iran">ایران</option>
                  <option value="usa">آمریکا</option>
                  <option value="canada">کانادا</option>
                  <option value="germany">آلمان</option>
                  <option value="france">فرانسه</option>
                  <option value="uk">انگلستان</option>
                  <option value="australia">استرالیا</option>
                  <option value="other">سایر</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="message">پیام (اختیاری)</label>
              <textarea
                id="message"
                name="message"
                rows={4}
                value={donorInfo.message}
                onChange={handleDonorInfoChange}
                placeholder="پیام یا یادداشت خود را بنویسید..."
              />
            </div>
          </div>

          <div className="donation-summary">
            <h3>خلاصه حمایت</h3>
            <div className="summary-item">
              <span>مبلغ حمایت:</span>
              <span>${donationAmount || '0'}</span>
            </div>
            <div className="summary-total">
              <span>مجموع:</span>
              <span>${donationAmount || '0'}</span>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn submit-btn" 
            disabled={isSubmitting || !donationAmount}
          >
            {isSubmitting ? 'در حال پردازش...' : 'ارسال درخواست حمایت'}
          </button>
        </form>
      </div>

      <div className="security-info">
        <h2>اطلاعات امنیتی</h2>
        <div className="security-features">
          <div className="feature">
            <h4>🔒 امنیت کامل</h4>
            <p>تمام اطلاعات شما با بالاترین استانداردهای امنیتی محافظت می‌شود</p>
          </div>
          <div className="feature">
            <h4>🔐 رمزگذاری</h4>
            <p>تمامی ارتباطات و داده‌ها رمزگذاری شده و محفوظ هستند</p>
          </div>
          <div className="feature">
            <h4>🛡️ حریم خصوصی</h4>
            <p>اطلاعات شخصی شما در اختیار هیچ شخص ثالثی قرار نمی‌گیرد</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonatePage;