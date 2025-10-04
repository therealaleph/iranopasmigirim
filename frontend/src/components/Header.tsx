import React, { useState } from 'react';
import './Header.css';

interface HeaderProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

const Header: React.FC<HeaderProps> = ({ onNavigate, currentPage }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (page: string) => {
    return currentPage === page ? 'active' : '';
  };

  const handleNavClick = (page: string) => {
    onNavigate(page);
    setIsMobileMenuOpen(false);
    
    // Update URL without page reload
    const pathMap: { [key: string]: string } = {
      'home': '/',
      'cooperation': '/cooperation',
      'prince': '/prince-reza-pahlavi',
      'project': '/project',
      'activities': '/activities',
      'resources': '/resources',
      'join': '/join-campaign',
      'donate': '/donate',
      'patriotic-reports': '/patriotic-reports'
    };
    
    const path = pathMap[page] || '/';
    window.history.pushState({}, '', path);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="header">
      <nav className="nav">
        <button onClick={() => onNavigate('home')} className="logo">
          ایران را پس می گیریم
        </button>
        
        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-button"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <span className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        {/* Desktop Navigation */}
        <ul className="nav-links desktop-nav">
          <li>
            <button 
              onClick={() => handleNavClick('cooperation')} 
              className={`nav-link ${isActive('cooperation')}`}
            >
              همکاری ملی
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('prince')} 
              className={`nav-link ${isActive('prince')}`}
            >
              شاهزاده رضا پهلوی
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('project')} 
              className={`nav-link ${isActive('project')}`}
            >
              پروژه شکوفایی
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('activities')} 
              className={`nav-link ${isActive('activities')}`}
            >
              تازه‌ترین‌های کارزار
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('resources')} 
              className={`nav-link ${isActive('resources')}`}
            >
              منابع
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('join')} 
              className={`nav-link ${isActive('join')}`}
            >
              پیوستن به کارزار
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('donate')} 
              className={`nav-link ${isActive('donate')}`}
            >
              حمایت مالی
            </button>
          </li>
        </ul>

        {/* Mobile Navigation */}
        <ul className={`nav-links mobile-nav ${isMobileMenuOpen ? 'open' : ''}`}>
          <li>
            <button 
              onClick={() => handleNavClick('cooperation')} 
              className={`nav-link ${isActive('cooperation')}`}
            >
              همکاری ملی
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('prince')} 
              className={`nav-link ${isActive('prince')}`}
            >
              شاهزاده رضا پهلوی
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('project')} 
              className={`nav-link ${isActive('project')}`}
            >
              پروژه شکوفایی
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('activities')} 
              className={`nav-link ${isActive('activities')}`}
            >
              تازه‌ترین‌های کارزار
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('resources')} 
              className={`nav-link ${isActive('resources')}`}
            >
              منابع
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('join')} 
              className={`nav-link ${isActive('join')}`}
            >
              پیوستن به کارزار
            </button>
          </li>
          <li>
            <button 
              onClick={() => handleNavClick('donate')} 
              className={`nav-link ${isActive('donate')}`}
            >
              حمایت مالی
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;