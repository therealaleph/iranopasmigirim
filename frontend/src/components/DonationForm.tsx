import React, { useState } from 'react';
import './DonationForm.css';

const DonationForm: React.FC = () => {
  const [formData, setFormData] = useState({
    donorName: '',
    donorEmail: '',
    amount: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/v1/public/submit-donation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      alert(data.message || 'حمایت مالی شما با موفقیت انجام شد');
      setFormData({
        donorName: '',
        donorEmail: '',
        amount: '',
        message: ''
      });
    } catch (error) {
      alert('خطا در پردازش حمایت مالی');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h2>فرم حمایت مالی</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="donorName">نام (اختیاری)</label>
          <input
            type="text"
            id="donorName"
            name="donorName"
            value={formData.donorName}
            onChange={handleChange}
            placeholder="نام خود را وارد کنید"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="donorEmail">ایمیل</label>
          <input
            type="email"
            id="donorEmail"
            name="donorEmail"
            value={formData.donorEmail}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="amount">مبلغ حمایت (دلار)</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            min="1"
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">پیام (اختیاری)</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            rows={4}
            placeholder="اگر پیامی برای همراهان کارزار دارید، اینجا بنویسید"
            className="form-input"
          />
        </div>

        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'در حال پردازش...' : 'حمایت مالی'}
        </button>
      </form>
    </div>
  );
};

export default DonationForm;
