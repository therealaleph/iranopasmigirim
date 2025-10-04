import React, { useState } from 'react';
import './PatrioticReportsPage.css';

interface PatrioticReportFormData {
  reportType: string;
  title: string;
  description: string;
  priority: string;
}

const PatrioticReportsPage: React.FC = () => {
  const [formData, setFormData] = useState<PatrioticReportFormData>({
    reportType: '',
    title: '',
    description: '',
    priority: 'medium'
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlert({ message, type });
    setTimeout(() => {
      setAlert(null);
    }, 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('http://localhost:3001/api/v1/public/patriotic-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (response.ok) {
        showAlert(data.message || 'گزارش شما با موفقیت ارسال شد!', 'success');
        setFormData({
          reportType: '',
          title: '',
          description: '',
          priority: 'medium'
        });
      } else {
        showAlert(data.message || 'خطا در ارسال گزارش', 'error');
      }
    } catch (error) {
      showAlert('خطا در ارسال گزارش', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="patriotic-reports-page">
      <div className="container">
        <div className="page-header">
          <h1>ارسال گزارش محرمانه</h1>
          <p>اطلاعات خود را به صورت امن و محرمانه ارسال کنید</p>
        </div>

        <div className="security-info">
          <div className="security-badges">
            <div className="badge">
              <span>🔐</span>
              <span>رمزگذاری کامل</span>
            </div>
            <div className="badge">
              <span>👤</span>
              <span>هویت محفوظ</span>
            </div>
            <div className="badge">
              <span>🔒</span>
              <span>ارتباط امن</span>
            </div>
          </div>
        </div>

        {alert && (
          <div className={`alert ${alert.type}`}>
            {alert.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="patriotic-report-form">
          <div className="form-group">
            <label htmlFor="reportType">نوع گزارش *</label>
            <select 
              id="reportType" 
              name="reportType" 
              value={formData.reportType} 
              onChange={handleChange} 
              required
            >
              <option value="">انتخاب کنید</option>
              <option value="documents">📁 اسناد</option>
              <option value="information">🔍 اطلاعات</option>
              <option value="data">📊 داده‌ها</option>
              <option value="testimony">👁️ شهادت</option>
              <option value="corruption">💰 فساد</option>
              <option value="strategic">🎯 راهبردی</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="title">عنوان گزارش *</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              value={formData.title} 
              onChange={handleChange} 
              required
              placeholder="عنوان مختصر گزارش خود را وارد کنید"
            />
          </div>

          <div className="form-group">
            <label htmlFor="priority">اولویت</label>
            <select 
              id="priority" 
              name="priority" 
              value={formData.priority} 
              onChange={handleChange}
            >
              <option value="low">کم</option>
              <option value="medium">متوسط</option>
              <option value="high">زیاد</option>
              <option value="urgent">فوری</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="description">توضیحات گزارش *</label>
            <textarea 
              id="description" 
              name="description" 
              rows={6} 
              value={formData.description} 
              onChange={handleChange} 
              required
              placeholder="جزئیات گزارش خود را به صورت کامل و دقیق شرح دهید..."
            />
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'در حال ارسال...' : '📤 ارسال گزارش محرمانه'}
            </button>
          </div>
        </form>

        <div className="privacy-notice">
          <h3>اطلاعات امنیتی</h3>
          <ul>
            <li>تمام اطلاعات شما به صورت رمزگذاری شده ارسال می‌شود</li>
            <li>هویت شما محفوظ خواهد ماند</li>
            <li>گزارشات شما فقط برای تیم امنیتی قابل دسترسی است</li>
            <li>از هرگونه اطلاعات شخصی خودداری کنید</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PatrioticReportsPage;
