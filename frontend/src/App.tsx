import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CooperationPage from './pages/CooperationPage';
import PrincePage from './pages/PrincePage';
import ProjectPage from './pages/ProjectPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ResourcesPage from './pages/ResourcesPage';
import JoinCampaignPage from './pages/JoinCampaignPage';
import DonatePage from './pages/DonatePage';
import PatrioticReportsPage from './pages/PatrioticReportsPage';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  useEffect(() => {
    // Handle URL-based routing
    const path = window.location.pathname;
    switch (path) {
      case '/cooperation':
        setCurrentPage('cooperation');
        break;
      case '/prince-reza-pahlavi':
        setCurrentPage('prince');
        break;
      case '/project':
        setCurrentPage('project');
        break;
      case '/activities':
        setCurrentPage('activities');
        break;
      case '/resources':
        setCurrentPage('resources');
        break;
      case '/join-campaign':
        setCurrentPage('join');
        break;
      case '/donate':
        setCurrentPage('donate');
        break;
      case '/patriotic-reports':
        setCurrentPage('patriotic-reports');
        break;
      default:
        setCurrentPage('home');
    }
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'cooperation':
        return <CooperationPage />;
      case 'prince':
        return <PrincePage />;
      case 'project':
        return <ProjectPage />;
      case 'activities':
        return <ActivitiesPage />;
      case 'resources':
        return <ResourcesPage />;
      case 'join':
        return <JoinCampaignPage />;
      case 'donate':
        return <DonatePage />;
      case 'patriotic-reports':
        return <PatrioticReportsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="App">
      <Header onNavigate={setCurrentPage} currentPage={currentPage} />
      <main className="main-content">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}

export default App;