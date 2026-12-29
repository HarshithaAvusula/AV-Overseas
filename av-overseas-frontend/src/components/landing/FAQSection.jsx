import React, { useState } from 'react';

const FAQS = [
  {
    q: 'How do I get started as a student on AV Overseas?',
    a: 'Click "Get Started as a Student", create your account, and submit your academic requirements or university goals. An admin will pair you with an appropriate domain expert.'
  },
  {
    q: 'How are live mentorship sessions conducted?',
    a: 'Sessions are scheduled directly inside the platform and conducted over Zoom, Google Meet, or Jitsi Meet, with structured action items and follow-up notes saved to your workspace.'
  },
  {
    q: 'How does Privacy Guard protect my communication?',
    a: 'All workspace messaging happens inside the platform, where automated moderation detects and redacts personal phone numbers, emails, and external contact details.'
  },
  {
    q: 'How do experts join the platform?',
    a: 'Expert accounts are onboarded and verified by AV Overseas administrators before being assigned to student mentorship cases.'
  }
];

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="lp-sec lp-sec-alt">
      <div className="lp-wrap">
        <div className="lp-sec-head centered lp-reveal">
          <div className="lp-sec-tag">FAQ</div>
          <h2 className="lp-sec-title">Common Questions</h2>
          <p className="lp-sec-sub">Clear answers about mentorship, sessions, and platform privacy.</p>
        </div>

        <div className="lp-faq-list lp-reveal">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="lp-faq-item">
                <button
                  type="button"
                  className="lp-faq-q"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <span style={{ color: 'var(--lp-blue)', fontSize: '1.2rem' }}>{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <div className="lp-faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
