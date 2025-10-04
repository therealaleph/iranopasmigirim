import React, { useState } from 'react';
import './IndividualForm.css';

const IndividualForm: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    country: '',
    interests: [] as string[],
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      const interest = value;
      setFormData(prev => ({
        ...prev,
        interests: checked 
          ? [...prev.interests, interest]
          : prev.interests.filter(i => i !== interest)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/v1/public/register-individual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      alert(data.message || 'ثبت نام شما با موفقیت انجام شد');
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        city: '',
        country: '',
        interests: [],
        message: ''
      });
    } catch (error) {
      alert('خطا در ارسال اطلاعات');
    } finally {
      setIsSubmitting(false);
    }
  };

  const interestOptions = [
    { value: 'political', label: 'فعالیت‌های سیاسی' },
    { value: 'media', label: 'رسانه و journalism' },
    { value: 'education', label: 'آموزش و آگاهی‌بخشی' },
    { value: 'humanitarian', label: 'کمک‌های بشر دوستانه' },
    { value: 'cultural', label: 'فعالیت‌های فرهنگی' },
    { value: 'technical', label: 'پشتیبانی فنی' }
  ];

  return (
    <div className="form-container">
      <h2>ثبت نام فردی</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="firstName">نام</label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="lastName">نام خانوادگی</label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">ایمیل</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="form-input"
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
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="city">شهر محل اقامت</label>
          <input
            type="text"
            id="city"
            name="city"
            value={formData.city}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="country">کشور محل اقامت</label>
          <input
            type="text"
            id="country"
            name="country"
            value={formData.country}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>علاقه‌مندی‌ها</label>
          <div className="checkbox-group">
            {interestOptions.map((option) => (
              <label key={option.value} className="checkbox-label">
                <input
                  type="checkbox"
                  name="interests"
                  value={option.value}
                  checked={formData.interests.includes(option.value)}
                  onChange={handleChange}
                />
                <span className="checkbox-text">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="message">پیام (اختیاری)</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            rows={4}
            placeholder="در صورت تمایل، توضیح بیشتری در مورد خود و دلایل پیوستن به کارزار بنویسید"
            className="form-input"
          />
        </div>

        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'در حال ارسال...' : 'ثبت نام'}
        </button>
      </form>
    </div>
  );
};

export default IndividualForm;
