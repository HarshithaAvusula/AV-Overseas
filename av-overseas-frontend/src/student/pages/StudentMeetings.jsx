import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../../admin/components/StatCard';

const MEETING_TYPES = [
  { value: 'REQUIREMENT_DISCUSSION', label: 'Requirement Discussion' },
  { value: 'ACADEMIC_COUNSELING', label: 'Academic Counseling' },
  { value: 'TUTORING_SESSION', label: 'Tutoring Session' },
  { value: 'MOCK_INTERVIEW', label: 'Mock Interview' },
  { value: 'EXPLANATION', label: 'Solution Walkthrough' },
  { value: 'FOLLOW_UP_MEETING', label: 'Follow-up Meeting' }
];

function formatDateTime(iso) {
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

export default function StudentMeetings({ apiBase, headers, showToast }) {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [data, setData] = useState({
    upcomingAndLive: [],
    history: [],
    counts: { upcoming: 0, live: 0, completed: 0, cancelledOrNoShow: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [detailMeeting, setDetailMeeting] = useState(null);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadMeetings = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (typeFilter !== 'ALL') qs.set('type', typeFilter);
      if (statusFilter !== 'ALL') qs.set('status', statusFilter);
      const res = await fetch(`${apiBase}/student/meetings?${qs.toString()}`, { headers: headersRef.current() });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [apiBase, typeFilter, statusFilter]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const handleConfirm = async (id) => {
    const res = await fetch(`${apiBase}/student/meetings/${id}/confirm`, {
      method: 'PUT',
      headers: headersRef.current()
    });
    if (res.ok) {
      if (toastRef.current) toastRef.current('Meeting attendance confirmed.', 'success');
      loadMeetings();
    }
  };

  const counts = data.counts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">My Meetings</h1>
          <p className="admin-page-subtitle">
            Manage your academic mentoring sessions, upcoming discussions and previous meetings.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadMeetings}>
          Refresh
        </button>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard label="Upcoming" value={counts.upcoming ?? 0} badgeText="Scheduled" hint="Future sessions" accent="#315EDE" />
        <StatCard label="Live Now" value={counts.live ?? 0} badgeText="Live" hint="Active right now" accent="#16A36A" />
        <StatCard label="Completed" value={counts.completed ?? 0} badgeText="Done" hint="Concluded sessions" accent="#475569" />
        <StatCard label="Cancelled / No Show" value={counts.cancelledOrNoShow ?? 0} badgeText="Closed" hint="Cancelled or missed" accent="#DC2626" />
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <div className="admin-toolbar">
          <select className="form-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="ALL">All Meeting Types</option>
            {MEETING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="LIVE">Live Now</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="NO_SHOW">No Show</option>
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            Upcoming & Live Sessions
          </h3>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#315EDE' }}>
            {data.upcomingAndLive.length} scheduled
          </span>
        </div>

        {loading ? (
          <p style={{ color: '#64748B', textAlign: 'center', padding: '1.5rem 0' }}>Loading meetings...</p>
        ) : data.upcomingAndLive.length === 0 ? (
          <div style={{ background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: '#101B35', marginBottom: '0.25rem' }}>No upcoming meetings</div>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
              When your expert or Admin schedules a session, it will appear here with its meeting link and details.
            </p>
          </div>
        ) : (
          <div className="table-container" style={{ width: '100%', display: 'block' }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Session Title</th>
                  <th>Assignment</th>
                  <th>Expert Tutor</th>
                  <th>Date & Time</th>
                  <th>Duration</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.upcomingAndLive.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#101B35' }}>{m.title}</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{m.type?.replace(/_/g, ' ')}</div>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: '#334155' }}>{m.assignmentTitle}</td>
                    <td style={{ fontWeight: 600 }}>{m.expertName}</td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>{formatDateTime(m.scheduledAt)}</td>
                    <td>{m.durationMinutes} min</td>
                    <td>{m.platform}</td>
                    <td>
                      <span className={`badge ${m.isLive ? 'badge-success' : 'badge-info'}`}>{m.effectiveStatus}</span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        {!m.studentConfirmed && (
                          <button type="button" className="btn btn-primary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }} onClick={() => handleConfirm(m.id)}>
                            Confirm
                          </button>
                        )}
                        {m.isLive && m.meetingLink && (
                          <a href={m.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}>
                            Join Meeting
                          </a>
                        )}
                        <button type="button" className="btn btn-secondary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }} onClick={() => setDetailMeeting(m)}>
                          View Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Meeting History
        </h3>
        {data.history.length === 0 ? (
          <p style={{ color: '#64748B', fontSize: '0.85rem', textAlign: 'center', margin: '1rem 0' }}>
            Completed and cancelled sessions will appear here.
          </p>
        ) : (
          <div className="table-container" style={{ width: '100%', display: 'block' }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Session Title</th>
                  <th>Assignment</th>
                  <th>Expert Tutor</th>
                  <th>Attendance</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((m) => (
                  <tr key={m.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>{formatDateTime(m.scheduledAt)}</td>
                    <td style={{ fontWeight: 700 }}>{m.title}</td>
                    <td style={{ fontSize: '0.82rem', color: '#475569' }}>{m.assignmentTitle}</td>
                    <td>{m.expertName}</td>
                    <td style={{ fontSize: '0.8rem', fontWeight: 600 }}>{m.attendanceStatus || 'PENDING'}</td>
                    <td>
                      <span className={`badge ${m.effectiveStatus === 'COMPLETED' ? 'badge-success' : 'badge-danger'}`}>
                        {m.effectiveStatus}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn btn-secondary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }} onClick={() => setDetailMeeting(m)}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailMeeting && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setDetailMeeting(null)}>
          <div className="admin-card" style={{ width: 'min(540px, 94vw)', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#101B35' }}>{detailMeeting.title}</h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  {detailMeeting.assignmentTitle} • {detailMeeting.expertName}
                </p>
              </div>
              <button type="button" className="btn btn-secondary" style={{ padding: '0.25rem 0.55rem' }} onClick={() => setDetailMeeting(null)}>✕</button>
            </div>
            <div style={{ fontSize: '0.84rem', display: 'grid', gap: '0.55rem', marginBottom: '1rem' }}>
              <div><strong>Scheduled:</strong> {formatDateTime(detailMeeting.scheduledAt)} ({detailMeeting.timezone || 'Asia/Kolkata'})</div>
              <div><strong>Duration:</strong> {detailMeeting.durationMinutes} minutes • {detailMeeting.platform}</div>
              {detailMeeting.purpose && <div><strong>Agenda:</strong> {detailMeeting.purpose}</div>}
              {detailMeeting.discussionSummary && <div><strong>Summary:</strong> {detailMeeting.discussionSummary}</div>}
              {detailMeeting.followUpActions && <div><strong>Follow-up Actions:</strong> {detailMeeting.followUpActions}</div>}
              {detailMeeting.cancellationReason && <div style={{ color: '#DC2626' }}><strong>Cancellation Reason:</strong> {detailMeeting.cancellationReason}</div>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              {detailMeeting.isLive && detailMeeting.meetingLink && (
                <a href={detailMeeting.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary">
                  Join Meeting
                </a>
              )}
              <button type="button" className="btn btn-secondary" onClick={() => setDetailMeeting(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
