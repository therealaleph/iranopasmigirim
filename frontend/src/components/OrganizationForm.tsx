import React, { useState } from 'react';
import './OrganizationForm.css';

const OrganizationForm: React.FC = () => {
  const [formData, setFormData] = useState({
    orgName: '',
    orgType: '',
    orgDescription: '',
    contactName: '',
    contactEmail: '',
    contactPhone: ''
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
      const response = await fetch('/api/v1/public/register-organization', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      alert(data.message || 'سازمان شما با موفقیت ثبت شد');
      setFormData({
        orgName: '',
        orgType: '',
        orgDescription: '',
        contactName: '',
        contactEmail: '',
        contactPhone: ''
      });
    } catch (error) {
      alert('خطا در ارسال اطلاعات');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h2>ثبت همکاری سازمانی</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="orgName">نام سازمان</label>
          <input
            type="text"
            id="orgName"
            name="orgName"
            value={formData.orgName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="orgType">نوع سازمان</label>
          <select
            id="orgType"
            name="orgType"
            value={formData.orgType}
            onChange={handleChange}
            required
            className="form-input"
          >
            <option value="">انتخاب کنید</option>
            <option value="political">سیاسی</option>
            <option value="civil">مدنی</option>
            <option value="cultural">فرهنگی</option>
            <option value="human_rights">حقوق بشر</option>
            <option value="media">رسانه‌ای</option>
            <option value="educational">آموزشی</option>
            <option value="other">سایر</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="orgDescription">توضیحات</label>
          <textarea
            id="orgDescription"
            name="orgDescription"
            value={formData.orgDescription}
            onChange={handleChange}
            rows={4}
            placeholder="توضیح مختصری در مورد سازمان و زمینه‌های همکاری"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="contactName">نام تماس</label>
          <input
            type="text"
            id="contactName"
            name="contactName"
            value={formData.contactName}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="contactEmail">ایمیل تماس</label>
          <input
            type="email"
            id="contactEmail"
            name="contactEmail"
            value={formData.contactEmail}
            onChange={handleChange}
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="contactPhone">شماره تماس</label>
          <input
            type="tel"
            id="contactPhone"
            name="contactPhone"
            value={formData.contactPhone}
            onChange={handleChange}
            className="form-input"
          />
        </div>

        <button type="submit" className="btn" disabled={isSubmitting}>
          {isSubmitting ? 'در حال ارسال...' : 'ثبت همکاری'}
        </button>
      </form>
    </div>
  );
};

export default OrganizationForm;
