import React, { useState } from 'react';
import './MediaForm.css';

const MediaForm: React.FC = () => {
  const [formData, setFormData] = useState({
    mediaName: '',
    mediaType: '',
    mediaDescription: '',
    mediaContact: '',
    mediaExperience: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      const response = await fetch('/api/v1/public/register-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      alert(data.message || 'درخواست همکاری رسانه‌ای شما ثبت شد');
      setFormData({
        mediaName: '',
        mediaType: '',
        mediaDescription: '',
        mediaContact: '',
        mediaExperience: ''
      });
    } catch (error) {
      alert('خطا در ارسال اطلاعات');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h2>همکاری رسانه‌ای</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="mediaName">نام رسانه/نام شما</label>
          <input
            type="text"
            id="mediaName"
            name="mediaName"
            value={formData.mediaName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="mediaType">نوع رسانه</label>
          <select
            id="mediaType"
            name="mediaType"
            value={formData.mediaType}
            onChange={handleChange}
            required
            className="form-input"
          >
            <option value="">انتخاب کنید</option>
            <option value="newspaper">روزنامه</option>
            <option value="magazine">مجله</option>
            <option value="website">وبسایت</option>
            <option value="blog">وبلاگ</option>
            <option value="social_media">شبکه‌های اجتماعی</option>
            <option value="tv">تلویزیون</option>
            <option value="radio">رادیو</option>
            <option value="freelance">فریلنس</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="mediaDescription">توضیحات</label>
          <textarea
            id="mediaDescription"
            name="mediaDescription"
            value={formData.mediaDescription}
            onChange={handleChange}
            rows={4}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="mediaContact">اطلاعات تماس</label>
          <input
            type="text"
            id="mediaContact"
            name="mediaContact"
            value={formData.mediaContact}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="mediaExperience">سابقه فعالیت</label>
          <textarea
            id="mediaExperience"
            name="mediaExperience"
            value={formData.mediaExperience}
            onChange={handleChange}
            rows={3}
            placeholder="سابقه فعالیت رسانه‌ای خود را شرح دهید"
            className="form-input"
          />
        </div>

        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'در حال ارسال...' : 'ثبت همکاری رسانه‌ای'}
        </button>
      </form>
    </div>
  );
};

export default MediaForm;
