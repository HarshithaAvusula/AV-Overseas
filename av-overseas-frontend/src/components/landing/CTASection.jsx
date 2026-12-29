import React from 'react';

export default function CTASection({ onOpenAuth }) {
  return (
    <section className="lp-sec">
      <div className="lp-wrap">
        <div className="lp-cta-box lp-reveal">
          <div style={{ fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.08em', color: 'var(--lp-gold)', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Get Started
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.55rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '0.85rem' }}>
            Your Next Chapter Starts With One Conversation.
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', maxWidth: '620px', margin: '0 auto 2rem', fontSize: '1rem' }}>
            You have the ambition. We help you find the expertise to move forward. Whether your goal is academic excellence, international admissions, or professional growth, start building your future with AV Overseas.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <button
              type="button"
              className="lp-btn lp-btn-gold"
              onClick={() => onOpenAuth('register', 'STUDENT')}
            >
              Create Your Student Account →
            </button>
            <button
              type="button"
              className="lp-btn lp-btn-outline"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
              onClick={() => onOpenAuth('login')}
            >
              Sign In
            </button>
          </div>

          <div style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              style={{ background: 'none', border: 'none', color: 'var(--lp-gold)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Sign In
            </button>
            {' · '}
            Interested in mentoring?{' '}
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Expert Portal →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
