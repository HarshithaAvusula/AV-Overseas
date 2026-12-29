import React from 'react';

export default function HeroSection({ onOpenAuth }) {
  return (
    <header className="lp-hero">
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-reveal is-visible">
          <div className="lp-eyebrow">
            <span className="lp-eyebrow-dot"></span>
            International Academic Mentorship &amp; Personalised Tutoring
          </div>
          <h1 className="lp-hero-h1">
            Your Global Ambition. <span>Our Expert Guidance.</span>
          </h1>
          <div className="lp-hero-kicker">
            Think Bigger. Learn Smarter. Achieve Globally.
          </div>
          <p className="lp-hero-desc">
            Your journey towards international education deserves more than generic advice. Connect with experienced academic mentors and domain specialists for personalised tutoring, university admissions guidance, technical mentorship, and career preparation.
          </p>
          <p className="lp-hero-desc" style={{ marginTop: '-1rem' }}>
            Whether you&apos;re preparing for a global university, mastering a challenging subject, or building your professional future, AV Overseas connects you with the right expertise.
          </p>

          <div className="lp-hero-ctas">
            <button
              type="button"
              className="lp-btn lp-btn-primary"
              onClick={() => onOpenAuth('register', 'STUDENT')}
            >
              Get Started as a Student →
            </button>
            <button
              type="button"
              className="lp-btn lp-btn-outline"
              onClick={() => onOpenAuth('login')}
            >
              Expert Sign In →
            </button>
          </div>

          <div className="lp-hero-meta">
            <span>Personalised Mentorship</span>
            <span>·</span>
            <span>Expert-Led Guidance</span>
            <span>·</span>
            <span>Privacy-First Collaboration</span>
          </div>
        </div>

        <div className="lp-hero-visual lp-reveal is-visible">
          <div className="lp-hero-photo-frame">
            <img
              src="/images/hero-mentorship.jpg"
              alt="University student in a 1-on-1 live academic mentorship session"
              className="lp-hero-photo"
            />
          </div>

          <div className="lp-float-card lp-float-top">
            <div className="lp-float-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="23 7 16 12 23 17 23 7" />
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--lp-navy)' }}>Live 1-on-1 Mentorship</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--lp-muted)' }}>Interactive Zoom, Meet &amp; Jitsi sessions</div>
            </div>
          </div>

          <div className="lp-float-card lp-float-bottom">
            <div className="lp-float-icon" style={{ background: 'rgba(232, 183, 91, 0.18)', color: '#9A6B16' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--lp-navy)' }}>Structured Progress Tracking</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--lp-muted)' }}>Milestones, draft reviews &amp; action items</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
