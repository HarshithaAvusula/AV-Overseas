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

export default function StudentDashboard({
  user,
  apiBase,
  headers,
  getStatusLabel,
  onOpenWorkspace,
  onNavigate
}) {
  const [data, setData] = useState({
    counts: { totalAssignments: 0, inProgress: 0, completed: 0 },
    upcomingMeeting: null,
    alerts: [],
    recentAssignments: []
  });
  const [loading, setLoading] = useState(true);

  const headersRef = useRef(headers);
  headersRef.current = headers;

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/student/dashboard/summary`, { headers: headersRef.current() });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const counts = data.counts || {};
  const meeting = data.upcomingMeeting;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Welcome back, {user?.name || 'Student'}</h1>
          <p className="admin-page-subtitle">Here is an overview of your academic tutoring activity.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate && onNavigate('new_assignment')}>
            + Submit New Assignment
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate && onNavigate('assignments')}>
            My Assignments
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate && onNavigate('meetings')}>
            Meetings
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate && onNavigate('messages')}>
            Messages
          </button>
        </div>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Total Assignments"
          value={counts.totalAssignments ?? 0}
          badgeText="All"
          hint="Submitted tutoring requests"
          accent="#315EDE"
        />
        <StatCard
          label="In Progress"
          value={counts.inProgress ?? 0}
          badgeText="Active"
          hint="Assignments currently being worked on by your assigned experts"
          accent="#E9A23B"
        />
        <StatCard
          label="Completed"
          value={counts.completed ?? 0}
          badgeText="Done"
          hint="Concluded academic projects"
          accent="#16A36A"
        />
        <StatCard
          label="Upcoming Meeting"
          value={meeting ? formatLocalDateTime(meeting.scheduledAt) : 'None'}
          badgeText={meeting ? 'Scheduled' : 'Clear'}
          hint={meeting ? `${meeting.title} • ${meeting.expertName}` : 'No confirmed upcoming meeting'}
          accent="#475569"
        />
      </div>

      {data.alerts && data.alerts.length > 0 && (
        <div className="admin-card" style={{ padding: '1.25rem 1.5rem' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            Attention Required
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {data.alerts.map((al, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '10px',
                  background: '#FEF3C7',
                  border: '1px solid #FDE68A'
                }}
              >
                <div>
                  <span className="badge badge-pending" style={{ marginRight: '0.5rem' }}>{al.type}</span>
                  <strong style={{ fontSize: '0.86rem', color: '#101B35' }}>{al.title}</strong>
                  <span style={{ fontSize: '0.82rem', color: '#475569', marginLeft: '0.5rem' }}>{al.message}</span>
                </div>
                {al.assignmentId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                    onClick={() => {
                      const found = data.recentAssignments.find((a) => a.id === al.assignmentId);
                      if (found && onOpenWorkspace) onOpenWorkspace(found);
                    }}
                  >
                    Open Workspace
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>Recent Assignments</h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              Sorted by nearest deadline first
            </p>
          </div>
        </div>

        <div className="table-container" style={{ width: '100%', display: 'block' }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Topic & Progress</th>
                <th>Expert</th>
                <th>University</th>
                <th>Status</th>
                <th>Deadline</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading your assignments...
                  </td>
                </tr>
              ) : data.recentAssignments.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No assignments submitted yet.
                  </td>
                </tr>
              ) : (
                data.recentAssignments.map((a) => {
                  const dl = getDeadlineState(a.deadline, a.status);
                  return (
                    <tr key={a.id}>
                      <td><span className="badge badge-info">{a.subject}</span></td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{a.title}</div>
                        {a.latestProgress && (
                          <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.15rem' }}>
                            {a.latestProgress}
                          </div>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{a.expertName}</td>
                      <td style={{ fontSize: '0.83rem', color: '#475569' }}>{a.universityName || '—'}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="badge badge-info">
                          {getStatusLabel ? getStatusLabel(a.status) : a.status}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: dl.kind === 'overdue' ? '#DC2626' : '#334155' }}>
                          {formatLocalDateTime(a.deadline)}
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
                          onClick={() => onOpenWorkspace && onOpenWorkspace(a)}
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
    </div>
  );
}
