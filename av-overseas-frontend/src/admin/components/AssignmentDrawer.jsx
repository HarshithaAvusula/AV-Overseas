import React, { useEffect, useState } from 'react';
import {
  fetchAdminAssignmentDetail,
  reassignAssignmentExpert,
  rescheduleAssignmentDeadline,
  updateAssignmentPriority
} from '../services/adminApi';

const Icon = ({ name, size = 15, color = 'currentColor' }) => {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0 }
  };
  switch (name) {
    case 'x':
      return <svg {...p}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
    case 'userCheck':
      return <svg {...p}><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><polyline points="17 11 19 13 23 9" /></svg>;
    case 'calendar':
      return <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'file':
      return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>;
    case 'video':
      return <svg {...p}><polygon points="23 7 16 12 23 17 23 7" /><rect x="1" y="5" width="15" height="14" rx="2" /></svg>;
    case 'message':
      return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
    case 'history':
      return <svg {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case 'external':
      return <svg {...p}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>;
    case 'download':
      return <svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;
    case 'alert':
      return <svg {...p}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
    case 'check':
      return <svg {...p}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    default:
      return null;
  }
};

const STATUS_BADGE_MAP = {
  PENDING_PAYMENT: 'badge-danger',
  PAID: 'badge-pending',
  ASSIGNED: 'badge-info',
  REQUIREMENT_MEETING: 'badge-info',
  REQUIREMENT_CONFIRMED: 'badge-info',
  IN_PROGRESS: 'badge-pending',
  ADMIN_REVIEW: 'badge-pending',
  EXPLANATION_MEETING: 'badge-info',
  COMPLETED: 'badge-success',
  DELIVERED: 'badge-success',
  CLOSED: 'badge-success'
};

function getDeadlineState(deadlineIso, status) {
  if (!deadlineIso) return { kind: 'normal', label: 'No deadline' };
  const done = ['COMPLETED', 'DELIVERED', 'CLOSED'].includes(status);
  const dl = new Date(deadlineIso).getTime();
  const now = Date.now();
  const diffHours = (dl - now) / (1000 * 60 * 60);
  if (!done && diffHours < 0) return { kind: 'overdue', label: 'Overdue' };
  if (!done && diffHours <= 48) return { kind: 'soon', label: 'Due Soon' };
  return { kind: 'normal', label: 'Scheduled' };
}

function formatLocalDateTime(iso) {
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

export default function AssignmentDrawer({
  assignmentId,
  apiBase,
  headers,
  expertsList = [],
  getStatusLabel,
  onClose,
  onUpdated,
  onOpenFullWorkspace,
  showToast
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedExpertId, setSelectedExpertId] = useState('');
  const [deadlineInput, setDeadlineInput] = useState('');
  const [priorityInput, setPriorityInput] = useState('MEDIUM');
  const [flaggedInput, setFlaggedInput] = useState(false);
  const [savingExpert, setSavingExpert] = useState(false);
  const [savingDeadline, setSavingDeadline] = useState(false);
  const [savingPriority, setSavingPriority] = useState(false);

  const loadDetail = async () => {
    if (!assignmentId) return;
    setLoading(true);
    try {
      const data = await fetchAdminAssignmentDetail(apiBase, headers, assignmentId);
      setDetail(data);
      setSelectedExpertId(data.assignment?.expertId || '');
      setDeadlineInput(toDatetimeLocalValue(data.assignment?.deadline));
      setPriorityInput(data.assignment?.priority || 'MEDIUM');
      setFlaggedInput(Boolean(data.assignment?.adminFlagged));
    } catch (err) {
      if (showToast) showToast(err.message || 'Could not load project details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setActiveTab('overview');
    if (assignmentId) {
      loadDetail();
    } else {
      setDetail(null);
    }
  }, [assignmentId]);

  if (!assignmentId) return null;

  const a = detail?.assignment;
  const student = detail?.student;
  const expert = detail?.expert;
  const files = detail?.files || [];
  const meetings = detail?.meetings || [];
  const messages = detail?.messages || [];
  const activities = detail?.activities || [];
  const dlState = a ? getDeadlineState(a.deadline, a.status) : { kind: 'normal', label: '' };

  const handleSaveExpert = async () => {
    setSavingExpert(true);
    try {
      const res = await reassignAssignmentExpert(apiBase, headers, assignmentId, selectedExpertId);
      if (res.ok) {
        if (showToast) showToast('Expert allocation updated.', 'success');
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        if (showToast) showToast('Failed to update expert allocation.', 'error');
      }
    } finally {
      setSavingExpert(false);
    }
  };

  const handleSaveDeadline = async () => {
    if (!deadlineInput) return;
    setSavingDeadline(true);
    try {
      const iso = new Date(deadlineInput).toISOString();
      const res = await rescheduleAssignmentDeadline(apiBase, headers, assignmentId, iso);
      if (res.ok) {
        if (showToast) showToast('Project deadline rescheduled.', 'success');
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        if (showToast) showToast('Failed to reschedule deadline.', 'error');
      }
    } finally {
      setSavingDeadline(false);
    }
  };

  const handleSavePriority = async () => {
    setSavingPriority(true);
    try {
      const res = await updateAssignmentPriority(apiBase, headers, assignmentId, {
        priority: priorityInput,
        adminFlagged: flaggedInput
      });
      if (res.ok) {
        if (showToast) showToast('Priority and attention status saved.', 'success');
        await loadDetail();
        if (onUpdated) onUpdated();
      } else {
        if (showToast) showToast('Failed to update priority.', 'error');
      }
    } finally {
      setSavingPriority(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview & Controls' },
    { id: 'timeline', label: `Timeline (${activities.length})` },
    { id: 'documents', label: `Documents (${files.length})` },
    { id: 'meetings', label: `Meetings (${meetings.length})` },
    { id: 'messages', label: `Communication (${messages.length})` }
  ];

  return (
    <div className="admin-drawer-backdrop" onClick={onClose}>
      <aside className="admin-drawer" onClick={(e) => e.stopPropagation()} aria-label="Assignment Details Drawer">
        <div className="admin-drawer-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', fontWeight: 700, background: '#E2E8F0', color: '#101B35', padding: '0.18rem 0.5rem', borderRadius: '6px' }}>
                {a?.referenceCode || 'Loading...'}
              </span>
              {a && (
                <span className={`badge ${STATUS_BADGE_MAP[a.status] || 'badge-info'}`}>
                  {getStatusLabel ? getStatusLabel(a.status) : a.status}
                </span>
              )}
              {a && dlState.kind !== 'normal' && (
                <span className={`admin-deadline-pill ${dlState.kind}`}>
                  <Icon name={dlState.kind === 'overdue' ? 'alert' : 'history'} size={12} />
                  {dlState.label}
                </span>
              )}
            </div>
            <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#101B35' }}>
              {a?.title || 'Loading project workspace...'}
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              {a ? `${a.subject} • ${a.universityName || 'Global University'}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '0.4rem', cursor: 'pointer', color: '#475569', display: 'inline-flex' }}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="admin-drawer-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-drawer-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="admin-drawer-body">
          {loading && !detail ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
              Loading assignment details...
            </div>
          ) : !a ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
              Assignment data unavailable.
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <>
                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.65rem' }}>
                      Project Overview
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem', fontSize: '0.84rem' }}>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Student</div>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{student?.name || a.studentName}</div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>{student?.email || ''}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Assigned Expert</div>
                        <div style={{ fontWeight: 700, color: expert ? '#101B35' : '#94A3B8' }}>
                          {expert?.name || a.expertName || 'Not yet assigned'}
                        </div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>{expert?.email || ''}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Target Deadline</div>
                        <div style={{ fontWeight: 700, color: dlState.kind === 'overdue' ? '#DC2626' : '#101B35' }}>
                          {formatLocalDateTime(a.deadline)}
                        </div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>
                          Word Count: {a.wordCount || 0} words
                        </div>
                      </div>
                    </div>
                    {(a.description || a.instructions) && (
                      <div style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px solid #E2E8F0', fontSize: '0.84rem', color: '#334155', lineHeight: 1.55 }}>
                        <strong style={{ display: 'block', marginBottom: '0.25rem', color: '#101B35' }}>Academic Requirements</strong>
                        {a.description}
                        {a.instructions && (
                          <div style={{ marginTop: '0.4rem', color: '#475569' }}>
                            <strong>Instructions:</strong> {a.instructions}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="admin-drawer-section">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#101B35', marginBottom: '0.65rem' }}>
                      <Icon name="userCheck" size={16} color="#315EDE" /> Expert Allocation
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <select
                        className="form-select"
                        style={{ flex: 1, minWidth: '210px' }}
                        value={selectedExpertId}
                        onChange={(e) => setSelectedExpertId(e.target.value)}
                      >
                        <option value="">-- Unassigned --</option>
                        {expertsList.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name} ({ex.email})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleSaveExpert}
                        disabled={savingExpert}
                      >
                        {savingExpert ? 'Saving...' : 'Update Expert'}
                      </button>
                    </div>
                  </div>

                  <div className="admin-drawer-section">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#101B35', marginBottom: '0.65rem' }}>
                      <Icon name="calendar" size={16} color="#315EDE" /> Deadline & Priority Controls
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.76rem' }}>Reschedule Deadline</label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <input
                            type="datetime-local"
                            className="form-input"
                            value={deadlineInput}
                            onChange={(e) => setDeadlineInput(e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleSaveDeadline}
                            disabled={savingDeadline}
                          >
                            {savingDeadline ? '...' : 'Save'}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.76rem' }}>Priority & Attention</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <select
                            className="form-select"
                            value={priorityInput}
                            onChange={(e) => setPriorityInput(e.target.value)}
                          >
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                          </select>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', whiteSpace: 'nowrap', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={flaggedInput}
                              onChange={(e) => setFlaggedInput(e.target.checked)}
                            />
                            Flag
                          </label>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleSavePriority}
                            disabled={savingPriority}
                          >
                            {savingPriority ? '...' : 'Apply'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'timeline' && (
                <div className="admin-drawer-section">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#101B35', marginBottom: '0.8rem' }}>
                    <Icon name="history" size={16} color="#315EDE" /> Chronological Audit History
                  </div>
                  {activities.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>No activity entries logged yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {activities.map((act) => (
                        <div key={act.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem 0.9rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#101B35' }}>{act.action}</span>
                            <span style={{ fontSize: '0.74rem', color: '#64748B' }}>{formatLocalDateTime(act.createdAt)}</span>
                          </div>
                          <div style={{ fontSize: '0.82rem', color: '#334155' }}>{act.description}</div>
                          <div style={{ marginTop: '0.3rem', fontSize: '0.74rem', color: '#64748B' }}>
                            By <strong>{act.actorName}</strong>
                            {act.oldStatus && act.newStatus && act.oldStatus !== act.newStatus
                              ? ` • ${act.oldStatus} → ${act.newStatus}`
                              : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="admin-drawer-section">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#101B35', marginBottom: '0.8rem' }}>
                    <Icon name="file" size={16} color="#315EDE" /> Uploaded Files & Deliverables
                  </div>
                  {files.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>No documents uploaded for this project.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {files.map((f) => (
                        <div key={f.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem 0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#101B35', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {f.originalFileName}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: '0.15rem' }}>
                              {f.fileType} • v{f.version} • Uploaded by {f.uploaderName} • {formatLocalDateTime(f.createdAt)}
                            </div>
                          </div>
                          <a
                            href={`${apiBase}/files/download?key=${encodeURIComponent(f.storageKey)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}
                          >
                            <Icon name="download" size={13} /> Download
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'meetings' && (
                <div className="admin-drawer-section">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#101B35', marginBottom: '0.8rem' }}>
                    <Icon name="video" size={16} color="#315EDE" /> Scheduled Meetings
                  </div>
                  {meetings.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>No meetings scheduled for this project yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {meetings.map((m) => (
                        <div key={m.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem 0.9rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '0.86rem', color: '#101B35' }}>{m.title || m.type}</strong>
                            <span className="badge badge-info">{m.status}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.25rem' }}>
                            {formatLocalDateTime(m.scheduledAt)} • {m.durationMinutes || 45} mins • {m.platform || 'Meet'}
                          </div>
                          {m.meetingLink && (
                            <a
                              href={m.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.45rem', fontSize: '0.78rem', fontWeight: 600, color: '#315EDE' }}
                            >
                              Open Meeting Link <Icon name="external" size={12} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="admin-drawer-section">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#101B35', marginBottom: '0.8rem' }}>
                    <Icon name="message" size={16} color="#315EDE" /> Platform-Mediated Communication
                  </div>
                  {messages.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>No chat messages exchanged yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {messages.map((msg) => (
                        <div key={msg.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.7rem 0.9rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#101B35' }}>
                              {msg.senderName}{' '}
                              <span style={{ fontWeight: 500, color: '#64748B', fontSize: '0.72rem' }}>({msg.senderRole})</span>
                            </span>
                            <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{formatLocalDateTime(msg.createdAt)}</span>
                          </div>
                          <div style={{ fontSize: '0.83rem', color: '#334155', whiteSpace: 'pre-wrap' }}>{msg.messageText}</div>
                          {msg.containsContactInfo && (
                            <div style={{ marginTop: '0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', fontWeight: 700, color: '#DC2626', background: '#FEF2F2', padding: '0.15rem 0.45rem', borderRadius: '6px' }}>
                              <Icon name="alert" size={12} /> Privacy Guard Triggered ({msg.moderationAction})
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="admin-drawer-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: '#64748B' }}>
            <Icon name="check" size={15} color="#16A36A" /> Changes sync immediately to audit history
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
            {a && onOpenFullWorkspace && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  onOpenFullWorkspace(a);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                Full Workspace <Icon name="external" size={14} />
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
