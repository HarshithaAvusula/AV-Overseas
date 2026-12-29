import React from 'react';

export default function AuthBranding() {
  return (
    <div className="auth-brand-pane">
      <img
        src="/images/auth-student-assistant.jpg"
        alt="Student working with an academic mentor"
        className="auth-brand-bg"
      />
      <div className="auth-brand-overlay"></div>

      <div className="auth-brand-content">
        <div className="auth-brand-logo">
          <div className="auth-brand-mark">AV</div>
          <span>AV OVERSEAS</span>
        </div>

        <div style={{ margin: '2rem 0' }}>
          <div className="auth-gold-pill">YOUR SUCCESS. OUR GUIDANCE.</div>
          <h2 className="auth-brand-h2">Guided 1-on-1 Academic Mentorship</h2>
          <p className="auth-brand-desc">
            Connect with experienced domain experts for personalised tutoring, university admissions guidance, SOP reviews, technical preparation, and interactive learning sessions.
          </p>
        </div>

        <div className="auth-brand-footer">
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#E8B75B' }}>
            Expert Guidance · Secure Communication · Personalised Support
          </div>
          <div style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.78)' }}>
            AV OVERSEAS — Helping You Move Forward, Globally.
          </div>
        </div>
      </div>
    </div>
  );
}
