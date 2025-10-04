import React from 'react';
import './ResourceCard.css';

interface ResourceCardProps {
  title: string;
  description: string;
  type: string;
  downloadLink: string;
}

const ResourceCard: React.FC<ResourceCardProps> = ({ title, description, type, downloadLink }) => {
  return (
    <div className="resource-card">
      <div className="resource-header">
        <h3>{title}</h3>
        <span className="resource-type">{type}</span>
      </div>
      <div className="resource-content">
        <p>{description}</p>
        <a href={downloadLink} className="download-btn" target="_blank" rel="noopener noreferrer">
          دانلود
        </a>
      </div>
    </div>
  );
};

export default ResourceCard;