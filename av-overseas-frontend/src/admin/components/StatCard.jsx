import React from 'react';

export default function StatCard({ label, value, hint, accent = '#315EDE', badgeText }) {
  return (
    <div className="admin-kpi-card" style={{ borderTop: `3px solid ${accent}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#52607A' }}>
          {label}
        </span>
        {badgeText && (
          <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '0.12rem 0.45rem', borderRadius: '999px', background: `${accent}18`, color: accent }}>
            {badgeText}
          </span>
        )}
      </div>
      <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#101B35', lineHeight: 1.15 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{hint}</div>
    </div>
  );
}
