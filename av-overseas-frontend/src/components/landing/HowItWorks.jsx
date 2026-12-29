import React from 'react';

const STEPS = [
  {
    idx: '01',
    title: 'Tell Us Your Goals',
    desc: 'Create your account and share your academic requirements, learning objectives, or university ambitions.'
  },
  {
    idx: '02',
    title: 'Connect With the Right Expert',
    desc: 'Get connected with a relevant domain expert based on your requirements and subject area.'
  },
  {
    idx: '03',
    title: 'Learn, Collaborate & Improve',
    desc: 'Participate in personalised mentorship sessions, discuss requirements, and receive expert feedback.'
  },
  {
    idx: '04',
    title: 'Review Your Progress',
    desc: 'Track assignment milestones, review deliverables, and continue improving with structured guidance.'
  }
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="lp-sec">
      <div className="lp-wrap">
        <div className="lp-sec-head centered lp-reveal">
          <div className="lp-sec-tag">How It Works</div>
          <h2 className="lp-sec-title">A Clearer Path From Ambition to Achievement</h2>
          <p className="lp-sec-sub">Your journey with AV Overseas, simplified.</p>
        </div>

        <div className="lp-steps">
          {STEPS.map((s) => (
            <div key={s.idx} className="lp-step lp-reveal">
              <span className="lp-step-idx">{s.idx}.</span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--lp-navy)', marginBottom: '0.5rem' }}>
                {s.title}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--lp-muted)', margin: 0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
