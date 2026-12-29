import React, { useEffect, useRef, useState } from 'react';
import { fetchAdminStudentDetail } from '../services/adminApi';

function getInitials(name) {
  if (!name) return 'S';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDateTime(iso) {
  if (!iso) return 'Not available';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function StudentProfileDrawer({
  studentId,
  apiBase,
  headers,
  getStatusLabel,
  onClose,
  onOpenAssignmentWorkspace,
  onRequestToggleStatus,
  showToast
}) {
  const [activeTab, setActiveTab] = useState('profile');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  useEffect(() => {
    setActiveTab('profile');
    if (!studentId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetchAdminStudentDetail(apiBase, () => headersRef.current(), studentId);
        if (!cancelled) setDetail(res);
      } catch (err) {
        if (!cancelled && toastRef.current) toastRef.current(err.message || 'Could not load student profile.', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId, apiBase]);

  if (!studentId) return null;

  const s = detail?.student;
  const assignments = detail?.assignments || [];
  const meetings = detail?.meetings || [];
  const messages = detail?.messages || [];

  const tabs = [
    { id: 'profile', label: 'Personal & Academic' },
    { id: 'assignments', label: `Assignments (${assignments.length})` },
    { id: 'communication', label: `Communication (${meetings.length + messages.length})` }
  ];

  return (
    <div className="admin-drawer-backdrop" onClick={onClose}>
      <aside className="admin-drawer" onClick={(e) => e.stopPropagation()} aria-label="Student Profile Drawer">
        <div className="admin-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <div className="admin-avatar" style={{ width: '44px', height: '44px', fontSize: '0.95rem' }}>
              {getInitials(s?.name)}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#101B35' }}>
                  {s?.name || 'Loading student...'}
                </h3>
                {s && (
                  <span className={`badge ${s.active ? 'badge-success' : 'badge-danger'}`}>
                    {s.active ? 'Active' : 'Inactive'}
                  </span>
                )}
              </div>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                {s?.email || ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student profile"
            style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '0.4rem 0.65rem', cursor: 'pointer', color: '#475569', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>

        <div className="admin-drawer-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-drawer-tab ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="admin-drawer-body">
          {loading && !detail ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
              Loading student profile...
            </div>
          ) : !s ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
              Student record unavailable.
            </div>
          ) : (
            <>
              {activeTab === 'profile' && (
                <>
                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.7rem' }}>
                      Personal Information
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem', fontSize: '0.84rem' }}>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Full Name</div>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{s.name}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Email Address</div>
                        <div style={{ fontWeight: 600, color: '#101B35' }}>{s.email}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Registration Date</div>
                        <div style={{ fontWeight: 600, color: '#101B35' }}>{formatDateTime(s.createdAt)}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Full Student ID</div>
                        <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#334155', wordBreak: 'break-all' }}>{s.id}</div>
                      </div>
                    </div>
                  </div>

                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.7rem' }}>
                      Academic & Order Summary
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.75rem', marginBottom: '0.85rem' }}>
                      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Total Orders</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#101B35' }}>{s.totalOrders}</div>
                      </div>
                      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Active Projects</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#315EDE' }}>{s.activeProjects}</div>
                      </div>
                      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.75rem' }}>
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>Completed</div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16A36A' }}>{s.completedProjects}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#334155' }}>
                      <strong>Universities:</strong>{' '}
                      {s.universities && s.universities.length > 0 ? s.universities.join(', ') : 'Not specified yet'}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'assignments' && (
                <div className="admin-drawer-section">
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.75rem' }}>
                    Assignment History
                  </div>
                  {assignments.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>No tutoring assignments submitted yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {assignments.map((a) => (
                        <div key={a.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 0.95rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                              <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', fontWeight: 700, background: '#F1F5F9', padding: '0.12rem 0.4rem', borderRadius: '5px' }}>
                                {a.referenceCode}
                              </span>
                              <strong style={{ fontSize: '0.86rem', color: '#101B35' }}>{a.title}</strong>
                            </div>
                            <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
                              {a.subject} • {a.universityName || '—'} • Expert: {a.expertName || 'Not yet assigned'}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className="badge badge-info">
                              {getStatusLabel ? getStatusLabel(a.status) : a.status}
                            </span>
                            {onOpenAssignmentWorkspace && (
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                                onClick={() => {
                                  onClose();
                                  onOpenAssignmentWorkspace(a);
                                }}
                              >
                                Open
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'communication' && (
                <>
                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.75rem' }}>
                      Meetings ({meetings.length})
                    </div>
                    {meetings.length === 0 ? (
                      <p style={{ color: '#64748B', fontSize: '0.84rem', margin: 0 }}>No meetings scheduled.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        {meetings.map((m) => (
                          <div key={m.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.7rem 0.85rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                              <strong style={{ fontSize: '0.84rem', color: '#101B35' }}>{m.title || m.type}</strong>
                              <span className="badge badge-info">{m.status}</span>
                            </div>
                            <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '0.2rem' }}>
                              {formatDateTime(m.scheduledAt)} • {m.platform || 'Meet'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.75rem' }}>
                      Recent Messages ({messages.length})
                    </div>
                    {messages.length === 0 ? (
                      <p style={{ color: '#64748B', fontSize: '0.84rem', margin: 0 }}>No messages recorded.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        {messages.map((msg) => (
                          <div key={msg.id} style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.65rem 0.85rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748B', marginBottom: '0.2rem' }}>
                              <span><strong style={{ color: '#101B35' }}>{msg.senderName}</strong> • {msg.referenceCode}</span>
                              <span>{formatDateTime(msg.createdAt)}</span>
                            </div>
                            <div style={{ fontSize: '0.82rem', color: '#334155' }}>{msg.messageText}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="admin-drawer-footer">
          <div>
            {s && onRequestToggleStatus && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ color: s.active ? '#DC2626' : '#16A36A', borderColor: s.active ? '#FECACA' : '#BBF7D0' }}
                onClick={() => onRequestToggleStatus(s)}
              >
                {s.active ? 'Deactivate Account' : 'Activate Account'}
              </button>
            )}
          </div>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
