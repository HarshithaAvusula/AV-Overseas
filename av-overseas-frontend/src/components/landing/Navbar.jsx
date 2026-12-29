import React from 'react';

export default function Navbar({ onOpenAuth }) {
  return (
    <nav className="lp-navbar">
      <div className="lp-wrap lp-navbar-inner">
        <div className="lp-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="lp-logo-mark">AV</div>
          <span>AV OVERSEAS</span>
        </div>

        <div className="lp-nav-links">
          <a href="#services">Services</a>
          <a href="#domains">Domains</a>
          <a href="#global">Global Guidance</a>
          <a href="#experts">Experts</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="lp-nav-actions">
          <button type="button" className="lp-btn lp-btn-outline" onClick={() => onOpenAuth('login')}>
            Sign In
          </button>
          <button type="button" className="lp-btn lp-btn-primary" onClick={() => onOpenAuth('register', 'STUDENT')}>
            Get Started →
          </button>
        </div>
      </div>
    </nav>
  );
}
