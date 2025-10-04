import React from 'react';
import ActivityCard from '../components/ActivityCard';
import './ActivitiesPage.css';

const ActivitiesPage: React.FC = () => {
  const activities = [
    {
      title: 'تظاهرات حمایت از مردم ایران',
      status: 'در حال برگزاری',
      description: 'تظاهرات گسترده ایرانیان مقیم خارج از کشور در حمایت از اعتراضات داخلی ایران در شهرهای مختلف جهان برگزار شد.',
      date: '۱۵ آبان ۱۴۰۲',
      participants: '۵۰۰۰+ شرکت‌کننده'
    },
    {
      title: 'نشست شورای ملی ایران',
      status: 'به اتمام رسیده',
      description: 'نشست فوق‌العاده شورای ملی ایران برای بررسی وضعیت جاری کشور و برنامه‌ریزی برای حمایت از جنبش مردمی.',
      date: '۱۰ آبان ۱۴۰۲',
      participants: '۵۰ شرکت‌کننده'
    },
    {
      title: 'کمپین جمع‌آوری کمک‌های بشر دوستانه',
      status: 'در حال برگزاری',
      description: 'کمپین بین‌المللی برای جمع‌آوری کمک‌های بشر دوستانه جهت حمایت از خانواده‌های آسیب‌دیده از سرکوب‌های اخیر.',
      date: '۱ آبان ۱۴۰۲',
      participants: '۱۰۰۰۰+ حامی'
    },
    {
      title: 'وبینار آموزشی حقوق بشر',
      status: 'برنامه‌ریزی شده',
      description: 'سلسله وبینارهای آموزشی در مورد حقوق بشر، حقوق زنان و آزادی‌های مدنی برای فعالان ایرانی.',
      date: '۲۵ آبان ۱۴۰۲',
      participants: 'ثبت‌نام باز'
    },
    {
      title: 'نمایشگاه عکس ایران آزاد',
      status: 'به اتمام رسیده',
      description: 'نمایشگاه عکس از مبارزات مردم ایران برای آزادی و دموکراسی در گالری‌های معتبر اروپایی.',
      date: '۱ مهر ۱۴۰۲',
      participants: '۲۰۰۰ بازدیدکننده'
    },
    {
      title: 'کنفرانس مجازی آینده ایران',
      status: 'برنامه‌ریزی شده',
      description: 'کنفرانس مجازی با حضور کارشناسان، فعالان سیاسی و نمایندگان جامعه مدنی برای بحث در مورد آینده ایران.',
      date: '۳۰ آبان ۱۴۰۲',
      participants: 'ثبت‌نام باز'
    }
  ];

  return (
    <div className="activities-page">
      <div className="container">
        <div className="page-header">
          <h1>فعالیت‌های اخیر</h1>
          <p>گزارش فعالیت‌ها و رویدادهای کارزار ایران را پس می گیریم</p>
        </div>

        <div className="activities-grid">
          {activities.map((activity, index) => (
            <ActivityCard
              key={index}
              title={activity.title}
              status={activity.status}
              description={activity.description}
              date={activity.date}
              participants={activity.participants}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActivitiesPage;
