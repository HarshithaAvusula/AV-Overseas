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

export default function ExpertMeetings({ apiBase, headers, showToast }) {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [data, setData] = useState({
    upcomingAndLive: [],
    history: [],
    assignedProjects: [],
    counts: { upcoming: 0, live: 0, completed: 0 }
  });
  const [loading, setLoading] = useState(true);

  const [showSchedule, setShowSchedule] = useState(false);
  const [form, setForm] = useState({
    assignmentId: '',
    title: '',
    type: 'REQUIREMENT_DISCUSSION',
    scheduledAt: '',
    durationMinutes: '45',
    platform: 'Google Meet',
    meetingLink: '',
    purpose: ''
  });
  const [saving, setSaving] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadMeetings = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (typeFilter !== 'ALL') qs.set('type', typeFilter);
      if (statusFilter !== 'ALL') qs.set('status', statusFilter);
      const res = await fetch(`${apiBase}/expert/meetings?${qs.toString()}`, { headers: headersRef.current() });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [apiBase, typeFilter, statusFilter]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${apiBase}/expert/meetings`, {
        method: 'POST',
        headers: headersRef.current(),
        body: JSON.stringify({
          ...form,
          scheduledAt: new Date(form.scheduledAt).toISOString(),
          durationMinutes: Number(form.durationMinutes || 45)
        })
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Meeting scheduled successfully.', 'success');
        setShowSchedule(false);
        setForm({
          assignmentId: '',
          title: '',
          type: 'REQUIREMENT_DISCUSSION',
          scheduledAt: '',
          durationMinutes: '45',
          platform: 'Google Meet',
          meetingLink: '',
          purpose: ''
        });
        loadMeetings();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Could not schedule meeting.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (id) => {
    const res = await fetch(`${apiBase}/expert/meetings/${id}/complete`, {
      method: 'PUT',
      headers: headersRef.current(),
      body: JSON.stringify({ attendanceStatus: 'ATTENDED' })
    });
    if (res.ok) {
      if (toastRef.current) toastRef.current('Meeting marked as completed.', 'success');
      loadMeetings();
    }
  };

  const handleCancel = async (id) => {
    const reason = window.prompt('Please enter cancellation reason:');
    if (!reason || !reason.trim()) return;
    const res = await fetch(`${apiBase}/expert/meetings/${id}/cancel`, {
      method: 'PUT',
      headers: headersRef.current(),
      body: JSON.stringify({ reason: reason.trim() })
    });
    if (res.ok) {
      if (toastRef.current) toastRef.current('Meeting cancelled.', 'success');
      loadMeetings();
    }
  };

  const counts = data.counts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Mentorship Meetings</h1>
          <p className="admin-page-subtitle">Schedule, monitor, and conclude assignment-linked sessions.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="button" className="btn btn-secondary" onClick={loadMeetings}>Refresh</button>
          <button type="button" className="btn btn-primary" onClick={() => setShowSchedule(true)}>+ Schedule Meeting</button>
        </div>
      </div>

      <div className="admin-projects-kpi-grid cols-3">
        <StatCard label="Upcoming" value={counts.upcoming ?? 0} badgeText="Scheduled" hint="Future booked sessions" accent="#315EDE" />
        <StatCard label="Live Now" value={counts.live ?? 0} badgeText="Live" hint="Sessions in progress" accent="#16A36A" />
        <StatCard label="Completed" value={counts.completed ?? 0} badgeText="Done" hint="Concluded sessions" accent="#475569" />
      </div>

      <div className="admin-card">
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
          </select>
        </div>

        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Upcoming & Live Sessions
        </h3>

        {loading ? (
          <p style={{ color: '#64748B', textAlign: 'center', padding: '1.5rem 0' }}>Loading meetings...</p>
        ) : data.upcomingAndLive.length === 0 ? (
          <div style={{ background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: '#101B35', marginBottom: '0.25rem' }}>No upcoming meetings</div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.84rem', color: '#64748B' }}>
              Scheduled mentorship sessions will appear here.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setShowSchedule(true)}>
              + Schedule Meeting
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '0.9rem' }}>
            {data.upcomingAndLive.map((m) => (
              <div key={m.id} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#315EDE' }}>{m.type?.replace(/_/g, ' ')}</span>
                  <span className={`badge ${m.isLive ? 'badge-success' : 'badge-info'}`}>{m.effectiveStatus}</span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#101B35', marginBottom: '0.2rem' }}>{m.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '0.5rem' }}>
                  {m.assignmentTitle} • {m.studentName}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748B', marginBottom: '0.8rem' }}>
                  {formatDateTime(m.scheduledAt)} • {m.durationMinutes} min • {m.platform}
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  {m.meetingLink && (
                    <a href={m.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}>
                      {m.isLive ? 'Join Meeting' : 'Meeting Link'}
                    </a>
                  )}
                  <button type="button" className="btn btn-secondary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }} onClick={() => handleComplete(m.id)}>
                    Complete
                  </button>
                  <button type="button" className="btn btn-secondary" style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem', color: '#DC2626' }} onClick={() => handleCancel(m.id)}>
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="admin-card">
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Meeting History
        </h3>
        {data.history.length === 0 ? (
          <p style={{ color: '#64748B', fontSize: '0.85rem', textAlign: 'center', margin: '1rem 0' }}>
            Completed, cancelled and concluded sessions will be archived here.
          </p>
        ) : (
          <div className="table-container" style={{ width: '100%', display: 'block' }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Meeting Date</th>
                  <th>Session Title</th>
                  <th>Assignment</th>
                  <th>Student</th>
                  <th>Duration</th>
                  <th>Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((m) => (
                  <tr key={m.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>{formatDateTime(m.scheduledAt)}</td>
                    <td style={{ fontWeight: 700 }}>{m.title}</td>
                    <td style={{ fontSize: '0.82rem', color: '#475569' }}>{m.assignmentTitle}</td>
                    <td>{m.studentName}</td>
                    <td>{m.durationMinutes} min</td>
                    <td style={{ fontSize: '0.8rem', fontWeight: 600 }}>{m.attendanceStatus || 'PENDING'}</td>
                    <td>
                      <span className={`badge ${m.effectiveStatus === 'COMPLETED' ? 'badge-success' : 'badge-danger'}`}>
                        {m.effectiveStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showSchedule && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setShowSchedule(false)}>
          <div className="admin-card" style={{ width: 'min(560px, 94vw)', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', fontWeight: 800, color: '#101B35' }}>
              Schedule Mentorship Meeting
            </h3>
            <form onSubmit={handleSchedule} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Assigned Project & Student *</label>
                <select className="form-select" required value={form.assignmentId} onChange={(e) => setForm({ ...form, assignmentId: e.target.value })}>
                  <option value="">Select assigned project...</option>
                  {(data.assignedProjects || []).map((p) => (
                    <option key={p.id} value={p.id}>{p.title} ({p.studentName})</option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Meeting Title *</label>
                <input className="form-input" required placeholder="e.g. Requirement Discussion" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Meeting Type *</label>
                <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {MEETING_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Date & Time *</label>
                <input type="datetime-local" className="form-input" required value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Duration *</label>
                <select className="form-select" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                </select>
              </div>
              <div>
                <label className="form-label">Platform *</label>
                <select className="form-select" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="Jitsi">Jitsi</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Meeting Link (optional)</label>
                <input className="form-input" placeholder="Auto-generated if blank" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowSchedule(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Scheduling...' : 'Schedule Meeting'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
