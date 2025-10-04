import React from 'react';
import './ActivityCard.css';

interface ActivityCardProps {
  title: string;
  status: string;
  description: string;
  date: string;
  participants: string;
}

const ActivityCard: React.FC<ActivityCardProps> = ({
  title,
  status,
  description,
  date,
  participants
}) => {
  return (
    <div className="activity-card">
      <div className="activity-header">
        <h3>{title}</h3>
        <span className="status">{status}</span>
      </div>
      <div className="activity-content">
        <p>{description}</p>
        <div className="activity-meta">
          <span className="date">{date}</span>
          <span className="participants">{participants}</span>
        </div>
      </div>
    </div>
  );
};

export default ActivityCard;
