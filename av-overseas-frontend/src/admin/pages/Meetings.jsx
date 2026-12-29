import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../components/StatCard';
import MeetingDetailDrawer from '../components/MeetingDetailDrawer';
import {
  fetchAdminMeetings,
  createAdminMeeting,
  downloadAdminMeetingsExport
} from '../services/adminApi';

const MEETING_TYPES = [
  { value: 'REQUIREMENT_DISCUSSION', label: 'Requirement Discussion' },
  { value: 'ACADEMIC_COUNSELING', label: 'Academic Counseling' },
  { value: 'TUTORING_SESSION', label: 'Tutoring Session' },
  { value: 'MOCK_INTERVIEW', label: 'Mock Interview' },
  { value: 'UNIVERSITY_SELECTION', label: 'University Selection' },
  { value: 'APPLICATION_GUIDANCE', label: 'Application Guidance' },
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

function getCountdownOrElapsed(iso, isLive) {
  if (!iso) return null;
  const diffMins = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (isLive) {
    const elapsed = Math.max(0, -diffMins);
    return `${elapsed}m elapsed`;
  }
  if (diffMins > 0 && diffMins <= 120) {
    return `Starts in ${diffMins}m`;
  }
  return null;
}

export default function Meetings({
  apiBase,
  headers,
  studentsList = [],
  expertsList = [],
  showToast
}) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [platformFilter, setPlatformFilter] = useState('ALL');
  const [studentFilter, setStudentFilter] = useState('ALL');
  const [expertFilter, setExpertFilter] = useState('ALL');

  const [data, setData] = useState({
    upcomingAndLive: [],
    history: [],
    counts: { scheduled: 0, live: 0, completed: 0, cancelledOrNoShow: 0 }
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    title: '',
    studentId: '',
    expertId: '',
    type: 'TUTORING_SESSION',
    scheduledAt: '',
    durationMinutes: '45',
    platform: 'Google Meet',
    purpose: '',
    meetingLink: ''
  });
  const [savingSchedule, setSavingSchedule] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  const hasLoadedRef = useRef(false);
  headersRef.current = headers;
  toastRef.current = showToast;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadMeetings = useCallback(async () => {
    if (!hasLoadedRef.current) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetchAdminMeetings(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        type: typeFilter,
        status: statusFilter,
        platform: platformFilter,
        studentId: studentFilter,
        expertId: expertFilter
      });
      setData(res);
      hasLoadedRef.current = true;
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load meetings.', 'error');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [apiBase, debouncedSearch, typeFilter, statusFilter, platformFilter, studentFilter, expertFilter]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setSavingSchedule(true);
    try {
      const res = await createAdminMeeting(apiBase, () => headersRef.current(), {
        ...scheduleForm,
        scheduledAt: new Date(scheduleForm.scheduledAt).toISOString(),
        durationMinutes: Number(scheduleForm.durationMinutes || 45)
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Mentorship meeting scheduled.', 'success');
        setShowScheduleModal(false);
        setScheduleForm({
          title: '',
          studentId: '',
          expertId: '',
          type: 'TUTORING_SESSION',
          scheduledAt: '',
          durationMinutes: '45',
          platform: 'Google Meet',
          purpose: '',
          meetingLink: ''
        });
        loadMeetings();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Could not schedule meeting.', 'error');
      }
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadAdminMeetingsExport(apiBase, () => headersRef.current());
      if (toastRef.current) toastRef.current('Meetings exported to CSV.', 'success');
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const counts = data.counts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Meetings Management</h1>
          <p className="admin-page-subtitle">Schedule, monitor and manage mentorship sessions.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={loadMeetings} disabled={refreshing}>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setShowScheduleModal(true)}>
            + Schedule Meeting
          </button>
        </div>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Scheduled Meetings"
          value={counts.scheduled ?? 0}
          badgeText="Scheduled"
          hint="Upcoming sessions"
          accent="#315EDE"
        />
        <StatCard
          label="Live Meetings"
          value={counts.live ?? 0}
          badgeText="Live"
          hint="Sessions in progress"
          accent="#16A36A"
        />
        <StatCard
          label="Completed Meetings"
          value={counts.completed ?? 0}
          badgeText="Done"
          hint="Successfully concluded"
          accent="#475569"
        />
        <StatCard
          label="Cancelled / No Show"
          value={counts.cancelledOrNoShow ?? 0}
          badgeText="Review"
          hint="Sessions requiring review"
          accent="#DC2626"
        />
      </div>

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar-search">
            <span style={{ position: 'absolute', left: '0.62rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '0.8rem', pointerEvents: 'none' }}>
              🔍
            </span>
            <input
              type="text"
              className="form-input"
              placeholder="Search student, expert, title, ID..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select className="form-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="ALL">All Meeting Types</option>
            {MEETING_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>

          <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="LIVE">Live Now</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="NO_SHOW">No Show</option>
          </select>

          <select className="form-select" value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)}>
            <option value="ALL">All Platforms</option>
            <option value="Google Meet">Google Meet</option>
            <option value="Zoom">Zoom</option>
            <option value="Jitsi">Jitsi</option>
          </select>

          <select className="form-select" value={studentFilter} onChange={(e) => setStudentFilter(e.target.value)}>
            <option value="ALL">All Students</option>
            {studentsList.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select className="form-select" value={expertFilter} onChange={(e) => setExpertFilter(e.target.value)}>
            <option value="ALL">All Experts</option>
            {expertsList.map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.name}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            Upcoming & Live Mentorship Sessions
          </h3>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#315EDE' }}>
            {data.upcomingAndLive.length} Scheduled
          </span>
        </div>

        {initialLoading ? (
          <p style={{ color: '#64748B', padding: '1.5rem 0', textAlign: 'center' }}>Loading meetings...</p>
        ) : data.upcomingAndLive.length === 0 ? (
          <div style={{ background: '#F8FAFC', border: '1px dashed #CBD5E1', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, color: '#101B35', marginBottom: '0.3rem' }}>No upcoming meetings</div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.84rem', color: '#64748B' }}>
              Scheduled mentorship sessions will appear here. You can create a meeting or adjust your filters.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setShowScheduleModal(true)}>
              + Schedule a Meeting
            </button>
          </div>
        ) : (
          <div className="table-container" style={{ width: '100%', display: 'block', opacity: refreshing ? 0.72 : 1 }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Meeting Title</th>
                  <th>Student</th>
                  <th>Expert</th>
                  <th>Meeting Type</th>
                  <th>Date & Time</th>
                  <th>Duration</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.upcomingAndLive.map((m) => {
                  const timerText = getCountdownOrElapsed(m.scheduledAt, m.isLive);
                  return (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 700, color: '#101B35' }}>{m.title}</td>
                      <td>{m.studentName}</td>
                      <td>{m.expertName}</td>
                      <td style={{ fontSize: '0.8rem', color: '#475569' }}>{m.type?.replace(/_/g, ' ')}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{formatDateTime(m.scheduledAt)}</div>
                        {timerText && (
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: m.isLive ? '#16A36A' : '#B45309' }}>
                            {timerText}
                          </span>
                        )}
                      </td>
                      <td>{m.durationMinutes} min</td>
                      <td>{m.platform}</td>
                      <td>
                        <span className={`badge ${m.isLive ? 'badge-success' : 'badge-info'}`}>
                          {m.effectiveStatus}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                          onClick={() => setSelectedMeeting(m)}
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            Meeting History
          </h3>
          <span style={{ fontSize: '0.78rem', color: '#64748B' }}>{data.history.length} records</span>
        </div>

        {data.history.length === 0 ? (
          <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '1rem 0', textAlign: 'center' }}>
            No completed, cancelled, or no-show sessions recorded yet.
          </p>
        ) : (
          <div className="table-container" style={{ width: '100%', display: 'block' }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Meeting Date</th>
                  <th>Session Title</th>
                  <th>Meeting Type</th>
                  <th>Student</th>
                  <th>Expert Tutor</th>
                  <th>Duration</th>
                  <th>Attendance</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((m) => (
                  <tr key={m.id}>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>{formatDateTime(m.scheduledAt)}</td>
                    <td style={{ fontWeight: 700, color: '#101B35' }}>{m.title}</td>
                    <td style={{ fontSize: '0.8rem', color: '#475569' }}>{m.type?.replace(/_/g, ' ')}</td>
                    <td>{m.studentName}</td>
                    <td>{m.expertName}</td>
                    <td>{m.durationMinutes} min</td>
                    <td style={{ fontSize: '0.8rem', fontWeight: 600 }}>{m.attendanceStatus || 'PENDING'}</td>
                    <td>
                      <span className={`badge ${m.effectiveStatus === 'COMPLETED' ? 'badge-success' : 'badge-danger'}`}>
                        {m.effectiveStatus}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                        onClick={() => setSelectedMeeting(m)}
                      >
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

      <MeetingDetailDrawer
        meeting={selectedMeeting}
        apiBase={apiBase}
        headers={headers}
        onClose={() => setSelectedMeeting(null)}
        onUpdated={loadMeetings}
        showToast={showToast}
      />

      {showScheduleModal && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setShowScheduleModal(false)}>
          <div className="admin-card" style={{ width: 'min(580px, 94vw)', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', fontWeight: 800, color: '#101B35' }}>
              Schedule a Mentorship Meeting
            </h3>
            <form onSubmit={handleScheduleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Meeting Title *</label>
                <input
                  className="form-input"
                  required
                  placeholder="e.g. Spring Boot Architecture Walkthrough"
                  value={scheduleForm.title}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Select Student *</label>
                <select
                  className="form-select"
                  required
                  value={scheduleForm.studentId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, studentId: e.target.value })}
                >
                  <option value="">Choose student</option>
                  {studentsList.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Select Expert *</label>
                <select
                  className="form-select"
                  required
                  value={scheduleForm.expertId}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, expertId: e.target.value })}
                >
                  <option value="">Choose expert</option>
                  {expertsList.map((ex) => (
                    <option key={ex.id} value={ex.id}>{ex.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Meeting Type *</label>
                <select
                  className="form-select"
                  value={scheduleForm.type}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, type: e.target.value })}
                >
                  {MEETING_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Meeting Date & Time *</label>
                <input
                  type="datetime-local"
                  className="form-input"
                  required
                  value={scheduleForm.scheduledAt}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledAt: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Duration (minutes) *</label>
                <select
                  className="form-select"
                  value={scheduleForm.durationMinutes}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, durationMinutes: e.target.value })}
                >
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                </select>
              </div>
              <div>
                <label className="form-label">Meeting Platform *</label>
                <select
                  className="form-select"
                  value={scheduleForm.platform}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, platform: e.target.value })}
                >
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="Jitsi">Jitsi</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Meeting Link (optional — auto-generated if blank)</label>
                <input
                  className="form-input"
                  placeholder="https://meet.google.com/..."
                  value={scheduleForm.meetingLink}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, meetingLink: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Meeting Description / Agenda</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  value={scheduleForm.purpose}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, purpose: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowScheduleModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingSchedule}>
                  {savingSchedule ? 'Scheduling...' : 'Schedule Meeting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
