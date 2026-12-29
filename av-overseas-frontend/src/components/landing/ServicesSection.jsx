import React from 'react';

const PATHWAYS = [
  {
    num: '01 — Academic Excellence',
    title: 'Personalised Academic Tutoring',
    desc: 'Turn difficult concepts into practical understanding with dedicated subject-matter mentors.',
    items: [
      'Computer Science and Engineering',
      'Programming and Software Development',
      'Data Science and Artificial Intelligence',
      'Research and Academic Projects'
    ],
    cta: 'Explore Academic Tutoring →'
  },
  {
    num: '02 — International Admissions',
    title: 'Your Gateway to Global Universities',
    desc: 'Navigate the international admissions process with guidance tailored to your academic profile and ambitions.',
    items: [
      'University selection and shortlisting',
      'Statement of Purpose guidance',
      'LOR and application essay reviews',
      'Scholarship and admissions preparation'
    ],
    cta: 'Explore Admissions Guidance →'
  },
  {
    num: '03 — Technology & Career Growth',
    title: 'Build Skills That Take You Further',
    desc: 'Prepare for competitive opportunities through practical mentorship and expert-led learning.',
    items: [
      'Technical interview preparation',
      'Data Structures and Algorithms',
      'System Design and Cloud Computing',
      'Mock interviews and personalised feedback'
    ],
    cta: 'Explore Career Mentorship →'
  },
  {
    num: '04 — Expert Collaboration',
    title: 'Learn Beyond the Classroom',
    desc: 'Experience personalised, interactive sessions with domain experts.',
    items: [
      'Live requirement discussions',
      'Screen-sharing and technical walkthroughs',
      'Solution and draft reviews',
      'Follow-up guidance and action items'
    ],
    cta: 'Explore Live Sessions →'
  }
];

export default function ServicesSection({ onOpenAuth }) {
  return (
    <section id="services" className="lp-sec">
      <div className="lp-wrap">
        <div className="lp-sec-head lp-reveal">
          <div className="lp-sec-tag">Pathways</div>
          <h2 className="lp-sec-title">Everything You Need to Move Forward</h2>
          <p className="lp-sec-sub">One platform. Multiple pathways. Endless possibilities.</p>
        </div>

        <div className="lp-services-grid">
          {PATHWAYS.map((p) => (
            <div key={p.num} className="lp-service-card lp-reveal">
              <div>
                <div className="lp-service-num">{p.num}</div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--lp-navy)', marginBottom: '0.6rem' }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: '0.94rem', color: 'var(--lp-muted)' }}>{p.desc}</p>
                <ul className="lp-service-list">
                  {p.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  className="lp-btn lp-btn-outline"
                  onClick={() => onOpenAuth('register', 'STUDENT')}
                >
                  {p.cta}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
