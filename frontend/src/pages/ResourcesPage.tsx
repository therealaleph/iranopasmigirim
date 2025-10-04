import React from 'react';
import ResourceCard from '../components/ResourceCard';
import './ResourcesPage.css';

const ResourcesPage: React.FC = () => {
  const resources = [
    {
      title: 'تاریخ ایران مدرن',
      description: 'کتابی جامع در مورد تاریخ ایران از انقلاب مشروطه تا انقلاب اسلامی و بررسی علل و عوامل منجر به تحولات سیاسی کشور.',
      type: 'کتاب',
      downloadLink: '#'
    },
    {
      title: 'حقوق بشر در اسلام',
      description: 'تحلیل جامعی از دیدگاه‌های مختلف اسلامی در مورد حقوق بشر، برابری جنسیتی و آزادی‌های مدنی.',
      type: 'مقاله',
      downloadLink: '#'
    },
    {
      title: 'گذار به دموکراسی',
      description: 'راهنمایی عملی برای فعالان سیاسی و مدنی در مورد چگونگی گذار مسالمت‌آمیز از استبداد به دموکراسی.',
      type: 'راهنما',
      downloadLink: '#'
    },
    {
      title: 'فرهنگ و هویت ایرانی',
      description: 'بررسی عناصر فرهنگی و هویتی ایران و نقش آن‌ها در شکل‌گیری جامعه مدنی و دموکراتیک.',
      type: 'کتاب',
      downloadLink: '#'
    },
    {
      title: 'اقتصاد سیاسی ایران',
      description: 'تحلیل ساختار اقتصادی ایران و راهکارهای اصلاحات اقتصادی پس از گذار به دموکراسی.',
      type: 'گزارش',
      downloadLink: '#'
    },
    {
      title: 'حقوق زنان در ایران',
      description: 'بررسی تاریخی و حقوقی وضعیت حقوق زنان در ایران و چشم‌انداز اصلاحات قانونی.',
      type: 'مقاله',
      downloadLink: '#'
    },
    {
      title: 'رسانه و آزادی بیان',
      description: 'راهنمایی برای خبرنگاران و رسانه‌های مستقل در ایران برای فعالیت در شرایط سرکوب.',
      type: 'راهنما',
      downloadLink: '#'
    },
    {
      title: 'محیط زیست ایران',
      description: 'بررسی مسائل زیست‌محیطی ایران و برنامه‌های پیشنهادی برای حفاظت از منابع طبیعی کشور.',
      type: 'گزارش',
      downloadLink: '#'
    }
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h1>منابع و مستندات</h1>
        <p>مجموعه‌ای از کتاب‌ها، مقالات، گزارش‌ها و راهنماهای مفید برای آگاهی‌بخشی و آموزش</p>
      </div>

      <div className="resources-grid">
        {resources.map((resource, index) => (
          <ResourceCard key={index} {...resource} />
        ))}
      </div>
    </div>
  );
};

export default ResourcesPage;