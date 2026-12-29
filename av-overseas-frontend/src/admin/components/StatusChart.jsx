import React from 'react';

export default function StatusChart({ analytics }) {
  const statusDistribution = analytics?.statusDistribution || [];
  const expertWorkload = analytics?.expertWorkload || [];
  const totalStatus = statusDistribution.reduce((sum, item) => sum + (item.count || 0), 0) || 1;
  const maxWorkload = Math.max(1, ...expertWorkload.map((e) => (e.active || 0) + (e.completed || 0)));

  return (
    <div className="admin-analytics-grid">
      {/* Assignment Status Overview */}
      <div className="admin-card" style={{ padding: '1.15rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
          <div>
            <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#101B35', margin: 0 }}>
              Assignment Status Overview
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
              Live distribution derived from database records
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#315EDE' }}>
            {statusDistribution.reduce((s, i) => s + (i.count || 0), 0)} Total
          </span>
        </div>

        <div style={{ display: 'grid', gap: '0.7rem' }}>
          {statusDistribution.map((item) => {
            const pct = Math.round(((item.count || 0) / totalStatus) * 100);
            return (
              <div key={item.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600, color: '#101B35' }}>{item.label}</span>
                  <span style={{ fontWeight: 700, color: item.color }}>
                    {item.count} ({pct}%)
                  </span>
                </div>
                <div style={{ height: '8px', borderRadius: '99px', background: '#F1F5F9', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: '99px',
                      background: item.color,
                      transition: 'width 0.4s ease'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expert Workload Distribution */}
      <div className="admin-card" style={{ padding: '1.15rem 1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
          <div>
            <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#101B35', margin: 0 }}>
              Expert Workload Distribution
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
              Active vs completed assignments per expert
            </span>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16A36A' }}>
            {expertWorkload.length} Experts
          </span>
        </div>

        {expertWorkload.length === 0 ? (
          <div style={{ color: '#64748B', fontSize: '0.84rem', padding: '1.5rem 0', textAlign: 'center' }}>
            No experts registered yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '0.7rem' }}>
            {expertWorkload.slice(0, 5).map((exp) => {
              const activePct = Math.round(((exp.active || 0) / maxWorkload) * 100);
              const donePct = Math.round(((exp.completed || 0) / maxWorkload) * 100);
              return (
                <div key={exp.expertId}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, color: '#101B35' }}>{exp.name}</span>
                    <span style={{ fontSize: '0.74rem', color: '#52607A' }}>
                      <strong style={{ color: '#315EDE' }}>{exp.active} active</strong> ·{' '}
                      <strong style={{ color: '#16A36A' }}>{exp.completed} done</strong>
                    </span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '99px', background: '#F1F5F9', display: 'flex', overflow: 'hidden' }}>
                    <div style={{ width: `${activePct}%`, background: '#315EDE', transition: 'width 0.4s ease' }} />
                    <div style={{ width: `${donePct}%`, background: '#16A36A', transition: 'width 0.4s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
