import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../../admin/components/StatCard';

function getDeadlineState(deadlineIso, status) {
  if (!deadlineIso) return { kind: 'normal', label: 'Scheduled' };
  const done = ['COMPLETED', 'DELIVERED', 'CLOSED'].includes(status);
  const diffHours = (new Date(deadlineIso).getTime() - Date.now()) / (1000 * 60 * 60);
  if (!done && diffHours < 0) return { kind: 'overdue', label: 'Overdue' };
  if (!done && diffHours <= 48) return { kind: 'soon', label: 'Due Soon' };
  return { kind: 'normal', label: 'On Track' };
}

function formatLocalDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

export default function ExpertDashboard({
  user,
  apiBase,
  headers,
  getStatusLabel,
  onOpenWorkspace
}) {
  const [data, setData] = useState({
    counts: { activeTasks: 0, upcomingMeetings: 0, pendingReview: 0, completedTasks: 0 },
    alerts: [],
    cases: [],
    upcomingMeetings: []
  });
  const [loading, setLoading] = useState(true);

  const headersRef = useRef(headers);
  headersRef.current = headers;

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/expert/dashboard`, { headers: headersRef.current() });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const counts = data.counts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Expert Dashboard</h1>
          <p className="admin-page-subtitle">
            Welcome back, {user?.name || 'Expert'}. Here&apos;s your mentoring workspace overview.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadDashboard}>
          Refresh
        </button>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Active Tasks"
          value={counts.activeTasks ?? 0}
          badgeText="Active"
          hint="Assigned and ongoing cases"
          accent="#315EDE"
        />
        <StatCard
          label="Requirement Meetings"
          value={counts.upcomingMeetings ?? 0}
          badgeText="Upcoming"
          hint="Scheduled mentorship sessions"
          accent="#16A36A"
        />
        <StatCard
          label="Pending Review"
          value={counts.pendingReview ?? 0}
          badgeText="Review"
          hint="Drafts awaiting Admin review"
          accent="#E9A23B"
        />
        <StatCard
          label="Completed Tasks"
          value={counts.completedTasks ?? 0}
          badgeText="Completed"
          hint="Successfully concluded cases"
          accent="#475569"
        />
      </div>

      {data.alerts && data.alerts.length > 0 && (
        <div className="admin-card">
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            Attention Required
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {data.alerts.map((al, idx) => (
              <div
                key={`${al.assignmentId}-${idx}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '10px',
                  background: al.type === 'URGENT' ? '#FEF2F2' : '#FEF3C7',
                  border: `1px solid ${al.type === 'URGENT' ? '#FECACA' : '#FDE68A'}`
                }}
              >
                <div>
                  <span className={`badge ${al.type === 'URGENT' ? 'badge-danger' : 'badge-pending'}`} style={{ marginRight: '0.5rem' }}>
                    {al.type}
                  </span>
                  <strong style={{ fontSize: '0.86rem', color: '#101B35' }}>{al.title}</strong>
                  <span style={{ fontSize: '0.82rem', color: '#475569', marginLeft: '0.5rem' }}>{al.message}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                  onClick={() => {
                    const found = data.cases.find((c) => c.id === al.assignmentId);
                    if (found && onOpenWorkspace) onOpenWorkspace(found);
                  }}
                >
                  Open Workspace
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>My Assigned Tutoring Cases</h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              Sorted by earliest deadline first
            </p>
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>
            {data.cases.length} {data.cases.length === 1 ? 'case' : 'cases'}
          </span>
        </div>

        <div className="table-container" style={{ width: '100%', display: 'block' }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Subject</th>
                <th>Topic</th>
                <th>University</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Deadline</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading assigned cases...
                  </td>
                </tr>
              ) : data.cases.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No tutoring cases assigned to you yet.
                  </td>
                </tr>
              ) : (
                data.cases.map((c) => {
                  const dl = getDeadlineState(c.deadline, c.status);
                  return (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{c.studentName}</td>
                      <td><span className="badge badge-info">{c.subject}</span></td>
                      <td style={{ fontWeight: 700, color: '#101B35' }}>{c.title}</td>
                      <td style={{ fontSize: '0.83rem', color: '#475569' }}>{c.universityName || '—'}</td>
                      <td>
                        <span className={`badge ${c.priority === 'HIGH' ? 'badge-danger' : 'badge-pending'}`}>
                          {c.priority || 'MEDIUM'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="badge badge-info">
                          {getStatusLabel ? getStatusLabel(c.status) : c.status}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: dl.kind === 'overdue' ? '#DC2626' : '#334155' }}>
                          {formatLocalDateTime(c.deadline)}
                        </div>
                        {dl.kind !== 'normal' && (
                          <span className={`admin-deadline-pill ${dl.kind}`}>{dl.label}</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', fontWeight: 600 }}
                          onClick={() => onOpenWorkspace && onOpenWorkspace(c)}
                        >
                          Open Workspace
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {data.upcomingMeetings && data.upcomingMeetings.length > 0 && (
        <div className="admin-card">
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            Upcoming Meetings
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {data.upcomingMeetings.map((m) => (
              <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0.85rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ fontSize: '0.86rem', color: '#101B35' }}>{m.title}</strong>
                  <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                    {m.studentName} • {formatLocalDateTime(m.scheduledAt)} • {m.platform}
                  </div>
                </div>
                {m.meetingLink && (
                  <a href={m.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}>
                    Join
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
