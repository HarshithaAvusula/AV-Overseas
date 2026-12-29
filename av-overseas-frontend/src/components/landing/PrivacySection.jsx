import React from 'react';

const PROTECTIONS = [
  {
    title: 'Privacy-First Communication',
    desc: 'Platform-mediated messaging with Privacy Guard features designed to protect personal contact information.'
  },
  {
    title: 'Structured Progress Tracking',
    desc: 'Keep track of assignment milestones, reviews, discussions, and updates in one workspace.'
  },
  {
    title: 'Secure Document Collaboration',
    desc: 'Share relevant academic documents through controlled platform access.'
  },
  {
    title: 'Transparent Expert Interactions',
    desc: 'Maintain a chronological record of important assignment and review activities.'
  }
];

export default function PrivacySection() {
  return (
    <section className="lp-sec lp-sec-navy">
      <div className="lp-wrap">
        <div className="lp-sec-head lp-reveal">
          <div className="lp-sec-tag">Trust &amp; Privacy</div>
          <h2 className="lp-sec-title">Designed Around Trust. Built Around Your Privacy.</h2>
          <p className="lp-sec-sub">
            Your academic journey involves personal information, important documents, and meaningful conversations. We take that responsibility seriously.
          </p>
        </div>

        <div className="lp-privacy-grid">
          {PROTECTIONS.map((item) => (
            <div key={item.title} className="lp-privacy-card lp-reveal">
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--lp-gold)', marginBottom: '0.85rem' }}></div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.45rem', color: '#fff' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
