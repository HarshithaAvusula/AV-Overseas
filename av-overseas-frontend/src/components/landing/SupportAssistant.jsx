import React, { useState } from 'react';

export default function SupportAssistant({ onOpenAuth }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <div className="lp-assistant-box">
          <div style={{ background: 'var(--lp-navy)', color: '#fff', padding: '0.9rem 1.1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>AV Overseas Guide</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--lp-gold)' }}>Quick Navigation Assistant</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1rem' }}
            >
              ✕
            </button>
          </div>

          <div style={{ padding: '1rem', display: 'grid', gap: '0.6rem' }}>
            <div style={{ fontSize: '0.84rem', color: 'var(--lp-muted)', marginBottom: '0.25rem' }}>
              Where would you like to jump?
            </div>
            <a href="#services" className="lp-btn lp-btn-outline" style={{ justifyContent: 'flex-start', padding: '0.55rem 0.85rem', fontSize: '0.84rem' }} onClick={() => setOpen(false)}>
              01. Explore Mentorship Pathways
            </a>
            <a href="#domains" className="lp-btn lp-btn-outline" style={{ justifyContent: 'flex-start', padding: '0.55rem 0.85rem', fontSize: '0.84rem' }} onClick={() => setOpen(false)}>
              02. Browse Subject Domains
            </a>
            <a href="#how-it-works" className="lp-btn lp-btn-outline" style={{ justifyContent: 'flex-start', padding: '0.55rem 0.85rem', fontSize: '0.84rem' }} onClick={() => setOpen(false)}>
              03. See How It Works
            </a>
            <button
              type="button"
              className="lp-btn lp-btn-primary"
              style={{ padding: '0.6rem 0.85rem', fontSize: '0.85rem', marginTop: '0.25rem' }}
              onClick={() => { setOpen(false); onOpenAuth('register', 'STUDENT'); }}
            >
              Create Student Account →
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        className="lp-assistant-fab"
        title="Platform Guide"
        onClick={() => setOpen(!open)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>
    </>
  );
}
