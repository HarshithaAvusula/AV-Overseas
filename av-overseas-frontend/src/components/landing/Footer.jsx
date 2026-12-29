import React from 'react';

export default function Footer({ onOpenAuth }) {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer-grid">
          <div>
            <div className="lp-logo" style={{ color: '#fff', marginBottom: '0.75rem' }}>
              <div className="lp-logo-mark">AV</div>
              <span>AV OVERSEAS</span>
            </div>
            <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem', marginBottom: '0.4rem' }}>
              Global Knowledge. Personalised Guidance. Better Opportunities.
            </div>
            <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.68)' }}>
              International Academic Mentorship &amp; Tutoring Platform.
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <ul>
              <li><a href="#top" onClick={(e) => { e.preventDefault(); onOpenAuth('login'); }}>Student Portal</a></li>
              <li><a href="#top" onClick={(e) => { e.preventDefault(); onOpenAuth('login'); }}>Expert Portal</a></li>
              <li><a href="#top" onClick={(e) => { e.preventDefault(); onOpenAuth('login'); }}>Admin Workspace</a></li>
            </ul>
          </div>

          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href="#services">Academic Tutoring</a></li>
              <li><a href="#global">Admissions Guidance</a></li>
              <li><a href="#domains">Technical Mentorship</a></li>
              <li><a href="#experts">Expert Network</a></li>
            </ul>
          </div>

          <div>
            <h4>Connect</h4>
            <ul>
              <li><a href="#how-it-works">How It Works</a></li>
              <li><a href="#services">Support</a></li>
              <li><a href="#experts">Privacy Guard</a></li>
            </ul>
          </div>
        </div>

        <div style={{ paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', color: 'rgba(255,255,255,0.6)' }}>
          <span>© 2026 AV Overseas. All Rights Reserved.</span>
          <span>Personalised Mentorship · Privacy-First Collaboration</span>
        </div>
      </div>
    </footer>
  );
}
