import React, { useState } from 'react';
import SignatureCounter from '../components/SignatureCounter';
import './JoinCampaignPage.css';

const JoinCampaignPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    city: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/v1/public/individual/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (response.ok) {
        showAlert('ثبت‌نام شما با موفقیت انجام شد', 'success');
        setFormData({ name: '', email: '', phone: '', country: '', city: '', message: '' });
      } else {
        showAlert(data.message || 'خطا در ثبت‌نام', 'error');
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
        <h1>پیوستن به کارزار</h1>
        <p>با امضای بیانیه همایش مونیخ، به جنبش ملی ایران بپیوندید</p>
      </div>

      <div className="signature-section">
        <h2>امضای بیانیه همایش مونیخ</h2>
        <p>با امضای این بیانیه، شما از اصول بنیادین جنبش ملی ایران حمایت می‌کنید:</p>
        <ul>
          <li>حفظ تمامیت ارضی ایران</li>
          <li>پاسداری از آزادی‌های فردی و برابری تمامی شهروندان</li>
          <li>جدایی دین از حکومت</li>
          <li>حق ملت ایران برای تعیین شکل حکومت دموکراتیک آینده خود</li>
        </ul>
        <SignatureCounter count={0} onCountUpdate={() => {}} />
      </div>

      <div className="registration-section">
        <h2>ثبت‌نام در کارزار</h2>
        <p>برای دریافت آخرین اخبار و اطلاعیه‌های کارزار، فرم زیر را تکمیل کنید:</p>
        
        {alert && (
          <div className={`alert ${alert.type}`}>
            {alert.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="registration-form">
          <div className="form-group">
            <label htmlFor="name">نام و نام خانوادگی *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">ایمیل *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">شماره تماس</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="country">کشور</label>
            <select
              id="country"
              name="country"
              value={formData.country}
              onChange={handleChange}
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

          <div className="form-group">
            <label htmlFor="city">شهر</label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="message">پیام (اختیاری)</label>
            <textarea
              id="message"
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              placeholder="پیام یا پیشنهاد خود را بنویسید..."
            />
          </div>

          <button type="submit" className="btn" disabled={isSubmitting}>
            {isSubmitting ? 'در حال ثبت...' : 'ثبت‌نام در کارزار'}
          </button>
        </form>
      </div>

      <div className="info-section">
        <h2>چرا به کارزار بپیوندید؟</h2>
        <div className="info-grid">
          <div className="info-card">
            <h3>اتحاد ملی</h3>
            <p>با پیوستن به کارزار، بخشی از بزرگترین جنبش ملی ایرانیان در سراسر جهان خواهید شد</p>
          </div>
          <div className="info-card">
            <h3>تأثیرگذاری</h3>
            <p>صدای شما در کنار صدها هزار ایرانی دیگر، تأثیر بیشتری بر سرنوشت کشور خواهد داشت</p>
          </div>
          <div className="info-card">
            <h3>آگاهی‌بخشی</h3>
            <p>از آخرین اخبار، رویدادها و فعالیت‌های کارزار مطلع شوید</p>
          </div>
          <div className="info-card">
            <h3>مشارکت فعال</h3>
            <p>در فعالیت‌ها و رویدادهای مختلف کارزار مشارکت کنید</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinCampaignPage;