import React, { useEffect, useRef, useState } from 'react';
import {
  rescheduleAdminMeeting,
  cancelAdminMeeting,
  updateAdminMeetingStatus
} from '../services/adminApi';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function toDatetimeLocalValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function MeetingDetailDrawer({
  meeting,
  apiBase,
  headers,
  onClose,
  onUpdated,
  showToast
}) {
  const [rescheduleInput, setRescheduleInput] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [attendance, setAttendance] = useState('ATTENDED');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  useEffect(() => {
    if (meeting) {
      setRescheduleInput(toDatetimeLocalValue(meeting.scheduledAt));
      setCancelReason(meeting.cancellationReason || '');
      setAttendance(meeting.attendanceStatus && meeting.attendanceStatus !== 'PENDING' ? meeting.attendanceStatus : 'ATTENDED');
      setNotes(meeting.expertNotes || '');
    }
  }, [meeting]);

  if (!meeting) return null;

  const isCompleted = meeting.effectiveStatus === 'COMPLETED';
  const isCancelled = meeting.effectiveStatus === 'CANCELLED';

  const handleReschedule = async () => {
    if (!rescheduleInput) return;
    setBusy(true);
    try {
      const res = await rescheduleAdminMeeting(apiBase, () => headersRef.current(), meeting.id, new Date(rescheduleInput).toISOString());
      if (res.ok) {
        if (toastRef.current) toastRef.current('Meeting rescheduled.', 'success');
        onUpdated();
        onClose();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Could not reschedule meeting.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    try {
      const res = await cancelAdminMeeting(apiBase, () => headersRef.current(), meeting.id, cancelReason || 'Cancelled by Admin');
      if (res.ok) {
        if (toastRef.current) toastRef.current('Meeting cancelled.', 'success');
        onUpdated();
        onClose();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Could not cancel meeting.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateLifecycle = async (nextStatus) => {
    setBusy(true);
    try {
      const res = await updateAdminMeetingStatus(apiBase, () => headersRef.current(), meeting.id, {
        status: nextStatus,
        attendanceStatus: nextStatus === 'NO_SHOW' ? 'NO_SHOW' : attendance,
        expertNotes: notes
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current(`Meeting marked as ${nextStatus}.`, 'success');
        onUpdated();
        onClose();
      } else {
        if (toastRef.current) toastRef.current('Failed to update meeting status.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-drawer-backdrop" onClick={onClose}>
      <aside className="admin-drawer" onClick={(e) => e.stopPropagation()} aria-label="Meeting Details Drawer">
        <div className="admin-drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.76rem', fontWeight: 700, background: '#E2E8F0', color: '#101B35', padding: '0.15rem 0.45rem', borderRadius: '6px' }}>
                MTG-{meeting.shortId}
              </span>
              <span className={`badge ${isCompleted ? 'badge-success' : isCancelled ? 'badge-danger' : 'badge-info'}`}>
                {meeting.effectiveStatus}
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#101B35' }}>{meeting.title}</h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              {meeting.type?.replace(/_/g, ' ')} • {meeting.platform} • {meeting.durationMinutes} mins
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '0.4rem 0.65rem', cursor: 'pointer', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>

        <div className="admin-drawer-body">
          <div className="admin-drawer-section">
            <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.65rem' }}>
              Participants & Schedule
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', fontSize: '0.84rem' }}>
              <div>
                <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Student</div>
                <div style={{ fontWeight: 700, color: '#101B35' }}>{meeting.studentName}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Expert Tutor</div>
                <div style={{ fontWeight: 700, color: '#101B35' }}>{meeting.expertName}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Scheduled Time ({meeting.timezone || 'Asia/Kolkata'})</div>
                <div style={{ fontWeight: 600, color: '#101B35' }}>{formatDateTime(meeting.scheduledAt)}</div>
              </div>
              <div>
                <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Attendance</div>
                <div style={{ fontWeight: 700, color: '#315EDE' }}>{meeting.attendanceStatus || 'PENDING'}</div>
              </div>
            </div>
            {meeting.meetingLink && (
              <div style={{ marginTop: '0.8rem' }}>
                <a href={meeting.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}>
                  Join / Open Meeting Link
                </a>
              </div>
            )}
            {meeting.purpose && (
              <div style={{ marginTop: '0.8rem', paddingTop: '0.75rem', borderTop: '1px solid #E2E8F0', fontSize: '0.83rem', color: '#334155' }}>
                <strong>Agenda:</strong> {meeting.purpose}
              </div>
            )}
          </div>

          {meeting.cancellationReason && (
            <div className="admin-drawer-section" style={{ background: '#FEF2F2', borderColor: '#FECACA' }}>
              <strong style={{ fontSize: '0.82rem', color: '#DC2626' }}>Cancellation Reason:</strong>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.83rem', color: '#7F1D1D' }}>{meeting.cancellationReason}</p>
            </div>
          )}

          {!isCompleted && (
            <div className="admin-drawer-section">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#101B35', marginBottom: '0.55rem' }}>
                Reschedule Meeting
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  type="datetime-local"
                  className="form-input"
                  style={{ flex: 1, minWidth: '210px' }}
                  value={rescheduleInput}
                  onChange={(e) => setRescheduleInput(e.target.value)}
                />
                <button type="button" className="btn btn-secondary" onClick={handleReschedule} disabled={busy}>
                  Save New Time
                </button>
              </div>
            </div>
          )}

          <div className="admin-drawer-section">
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#101B35', marginBottom: '0.6rem' }}>
              Session Notes & Outcome
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {!isCompleted && (
                <div>
                  <label className="form-label" style={{ fontSize: '0.76rem' }}>Attendance Record</label>
                  <select className="form-select" value={attendance} onChange={(e) => setAttendance(e.target.value)}>
                    <option value="ATTENDED">Attended</option>
                    <option value="PARTIAL">Partial</option>
                    <option value="NO_SHOW">No Show</option>
                  </select>
                </div>
              )}
              <div>
                <label className="form-label" style={{ fontSize: '0.76rem' }}>Session Notes / Follow-up</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  readOnly={isCompleted}
                  placeholder="Record session notes or follow-up items..."
                />
              </div>
              {!isCompleted && !isCancelled && (
                <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={() => handleUpdateLifecycle('COMPLETED')} disabled={busy}>
                    Mark Completed
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => handleUpdateLifecycle('NO_SHOW')} disabled={busy}>
                    Mark No Show
                  </button>
                </div>
              )}
            </div>
          </div>

          {!isCompleted && !isCancelled && (
            <div className="admin-drawer-section">
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#DC2626', marginBottom: '0.5rem' }}>
                Cancel Meeting
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1 }}
                  placeholder="Reason for cancellation..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: '#DC2626', borderColor: '#FECACA' }}
                  onClick={handleCancel}
                  disabled={busy}
                >
                  Cancel Meeting
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="admin-drawer-footer">
          <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
            Completed meetings are locked against silent date/attendance edits.
          </span>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </aside>
    </div>
  );
}
