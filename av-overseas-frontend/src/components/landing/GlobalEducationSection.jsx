import React, { useState } from 'react';

const DESTINATIONS = [
  { name: 'United States', focus: 'MS CS, Data Science, MBA & Research Fellowships' },
  { name: 'United Kingdom', focus: 'Russell Group 1-Year Master’s & Personal Statements' },
  { name: 'Germany & EU', focus: 'TU9 Engineering Tracks & Motivation Letters' },
  { name: 'Canada & Australia', focus: 'Co-op Graduate Programs & Scholarship Essays' }
];

export default function GlobalEducationSection({ onOpenAuth }) {
  const [selectedDest, setSelectedDest] = useState(DESTINATIONS[0]);

  return (
    <section id="global" className="lp-sec">
      <div className="lp-wrap lp-split">
        <div className="lp-split-media lp-reveal">
          <img
            src="/images/study-abroad.jpg"
            alt="Global university destinations, graduation cap, and admissions guidance"
          />
        </div>

        <div className="lp-reveal">
          <div className="lp-sec-tag">Global Education</div>
          <h2 className="lp-sec-title">International Destinations &amp; Admissions Support</h2>
          <p className="lp-sec-sub">
            Select a study destination to preview how our advisors tailor university shortlisting, SOP reviews, and application milestones to each region.
          </p>

          <div className="lp-dest-pills">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.name}
                type="button"
                className={`lp-dest-pill ${selectedDest.name === dest.name ? 'active' : ''}`}
                onClick={() => setSelectedDest(dest)}
              >
                {dest.name}
              </button>
            ))}
          </div>

          <div style={{ background: '#fff', border: '1px solid var(--lp-border)', borderRadius: '16px', padding: '1.25rem 1.4rem', marginBottom: '1.5rem' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--lp-blue)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {selectedDest.name} Pathway
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--lp-navy)', marginTop: '0.25rem' }}>
              {selectedDest.focus}
            </div>
          </div>

          <button type="button" className="lp-btn lp-btn-primary" onClick={() => onOpenAuth('register', 'STUDENT')}>
            Start Admissions Guidance →
          </button>
        </div>
      </div>
    </section>
  );
}
