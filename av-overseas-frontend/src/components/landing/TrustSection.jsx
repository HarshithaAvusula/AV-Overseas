import React from 'react';

const PILLARS = [
  {
    title: '1-on-1 Personalised Mentorship',
    desc: 'Learn directly from experienced professionals through interactive sessions.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  },
  {
    title: 'Global Education Guidance',
    desc: 'Make informed decisions about universities, applications, and your academic future.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    )
  },
  {
    title: 'Secure Collaboration',
    desc: 'Communicate, share documents, and track your mentorship journey through one platform.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    )
  }
];

export default function TrustSection() {
  return (
    <section className="lp-trust-band">
      <div className="lp-wrap">
        <div style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', color: 'var(--lp-gold)', marginBottom: '1.25rem' }}>
          YOUR FUTURE, SUPPORTED BY EXPERTISE
        </div>
        <div className="lp-trust-grid">
          {PILLARS.map((p) => (
            <div key={p.title} className="lp-trust-pillar">
              <div className="lp-trust-icon">{p.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.3rem' }}>{p.title}</div>
                <div style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.75)' }}>{p.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
