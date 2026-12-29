import React, { useState } from 'react';

const DOMAINS = [
  {
    id: 'cs',
    category: 'Computer Science & Engineering',
    title: 'Computer Science & Engineering',
    summary: 'Build strong software engineering fundamentals and ship architecture-grade coursework.',
    tags: ['Full-Stack Development', 'Java', 'Spring Boot', 'React', 'Cloud', 'Algorithms', 'System Design']
  },
  {
    id: 'ai',
    category: 'Data Science & Artificial Intelligence',
    title: 'Data Science & Artificial Intelligence',
    summary: 'Master statistical modelling, neural networks, and reproducible research workflows.',
    tags: ['Machine Learning', 'Python', 'Deep Learning', 'NLP', 'Data Analytics', 'Research']
  },
  {
    id: 'business',
    category: 'Business & Finance',
    title: 'Business & Finance',
    summary: 'Strengthen analytical decision-making, case frameworks, and MBA application strategy.',
    tags: ['Business Analytics', 'Financial Modelling', 'Strategy', 'Management', 'MBA Preparation']
  },
  {
    id: 'abroad',
    category: 'Study Abroad & Admissions',
    title: 'Study Abroad & Admissions',
    summary: 'Receive tailored guidance for university shortlisting, SOP reviews, and admissions prep.',
    tags: ['University Selection', 'SOP Guidance', 'Application Preparation', 'Scholarship Guidance']
  }
];

export default function DomainsSection({ onOpenAuth }) {
  const [activeTab, setActiveTab] = useState('ALL');
  const tabs = ['ALL', ...DOMAINS.map((d) => d.category)];
  const visible = activeTab === 'ALL' ? DOMAINS : DOMAINS.filter((d) => d.category === activeTab);

  return (
    <section id="domains" className="lp-sec lp-sec-alt">
      <div className="lp-wrap">
        <div className="lp-sec-head lp-reveal" style={{ marginBottom: '1.75rem' }}>
          <div className="lp-sec-tag">Domains</div>
          <h2 className="lp-sec-title">Find Your Area of Expertise</h2>
          <p className="lp-sec-sub">The right mentor makes all the difference.</p>
        </div>

        <div className="lp-domain-tabs lp-reveal">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`lp-domain-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'ALL' ? 'All Domains' : tab}
            </button>
          ))}
        </div>

        <div className="lp-domains-grid">
          {visible.map((dom) => (
            <div key={dom.id} className="lp-domain-card lp-reveal">
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--lp-blue)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                {dom.category}
              </div>
              <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: 'var(--lp-navy)', marginBottom: '0.45rem' }}>
                {dom.title}
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--lp-muted)' }}>{dom.summary}</p>
              <div className="lp-chip-row">
                {dom.tags.map((t) => (
                  <span key={t} className="lp-chip">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '2rem' }} className="lp-reveal">
          <button type="button" className="lp-btn lp-btn-navy" onClick={() => onOpenAuth('register', 'STUDENT')}>
            Explore All Domains →
          </button>
        </div>
      </div>
    </section>
  );
}
