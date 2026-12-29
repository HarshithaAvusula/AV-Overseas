import React from 'react';

const DISCOVERY_CRITERIA = [
  'Subject expertise and specialisation',
  'Professional and academic experience',
  'Availability and preferred session format',
  'Your individual learning objectives'
];

export default function MentorShowcase({ onOpenAuth }) {
  return (
    <section id="experts" className="lp-sec lp-sec-alt">
      <div className="lp-wrap lp-split">
        <div className="lp-reveal">
          <div className="lp-sec-tag">Expert Network</div>
          <h2 className="lp-sec-title">Learn From People Who Know the Way</h2>
          <p className="lp-sec-sub" style={{ marginBottom: '1rem' }}>
            Meet the expertise behind your progress. Connect with mentors who bring practical industry knowledge, academic experience, and personalised guidance to every interaction.
          </p>
          <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--lp-navy)', marginBottom: '0.75rem' }}>
            Discover mentors based on:
          </div>
          <ul className="lp-service-list" style={{ marginBottom: '1.75rem' }}>
            {DISCOVERY_CRITERIA.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <button type="button" className="lp-btn lp-btn-primary" onClick={() => onOpenAuth('register', 'STUDENT')}>
            Explore Our Experts →
          </button>
        </div>

        <div className="lp-split-media lp-reveal">
          <img
            src="/images/tutoring-collab.jpg"
            alt="1-on-1 technical tutoring and mentor collaboration workspace"
          />
        </div>
      </div>
    </section>
  );
}
