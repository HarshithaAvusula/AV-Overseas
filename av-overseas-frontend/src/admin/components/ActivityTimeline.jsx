import React from 'react';

export default function ActivityTimeline({ activities, localizeTime }) {
  return (
    <div className="admin-card" style={{ padding: '1.15rem 1.25rem' }}>
      <div style={{ marginBottom: '0.9rem' }}>
        <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#101B35', margin: 0 }}>
          Recent Platform Activity
        </h3>
        <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
          Chronological audit trail across workspaces
        </span>
      </div>

      {(!activities || activities.length === 0) ? (
        <div style={{ fontSize: '0.84rem', color: '#64748B', padding: '1.5rem 0', textAlign: 'center' }}>
          No recent platform activity recorded yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.85rem', maxHeight: '460px', overflowY: 'auto' }}>
          {activities.slice(0, 12).map((act) => (
            <div key={act.id} style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start', paddingBottom: '0.75rem', borderBottom: '1px solid #F1F5F9' }}>
              <div style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#315EDE', marginTop: '0.35rem', flexShrink: 0 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#101B35' }}>
                  {act.action?.replace(/_/g, ' ')}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#315EDE', fontWeight: 600 }}>
                  {act.assignmentTitle} · {act.actorName}
                </div>
                <div style={{ fontSize: '0.76rem', color: '#52607A', marginTop: '0.15rem' }}>
                  {act.description}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                  {localizeTime(act.createdAt)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
