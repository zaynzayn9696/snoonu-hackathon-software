import { useState, useEffect } from 'react';
import logo from '../assets/logo.svg';
import './PageLoader.css';

export default function PageLoader() {
  const [isLoading, setIsLoading] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Start exit animation after content loads
    const timer = setTimeout(() => {
      setIsExiting(true);
      // Remove loader after exit animation
      setTimeout(() => setIsLoading(false), 600);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  if (!isLoading) return null;

  return (
    <div className={`page-loader ${isExiting ? 'exiting' : ''}`}>
      {/* Background with animated gradient */}
      <div className="loader-bg">
        <div className="loader-gradient-1"></div>
        <div className="loader-gradient-2"></div>
        <div className="loader-gradient-3"></div>
      </div>

      {/* Main content */}
      <div className="loader-content">
        {/* Animated Logo */}
        <div className="loader-logo-container">
          {/* Orbiting rings */}
          <div className="loader-orbit loader-orbit-1">
            <div className="loader-orbit-dot"></div>
          </div>
          <div className="loader-orbit loader-orbit-2">
            <div className="loader-orbit-dot"></div>
          </div>
          <div className="loader-orbit loader-orbit-3">
            <div className="loader-orbit-dot"></div>
          </div>
          
          {/* Pulsing glow */}
          <div className="loader-glow"></div>
          
          {/* Logo center - just the glow circle */}
          <div className="loader-logo-circle"></div>
        </div>

        {/* Snoonu Logo */}
        <div className="loader-brand-logo">
          <img src={logo} alt="Snoonu" className="loader-logo-img" />
        </div>

        {/* Tagline */}
        <div className="loader-tagline">
          <span>Delivering</span>
          <span>happiness</span>
          <span>to you</span>
        </div>

        {/* Progress bar */}
        <div className="loader-progress">
          <div className="loader-progress-track">
            <div className="loader-progress-fill"></div>
            <div className="loader-progress-glow"></div>
          </div>
        </div>
      </div>

      {/* Floating particles */}
      <div className="loader-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className={`loader-particle loader-particle-${i}`}></div>
        ))}
      </div>
    </div>
  );
}
