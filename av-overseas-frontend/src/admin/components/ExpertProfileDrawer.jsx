import React, { useEffect, useRef, useState } from 'react';
import { fetchAdminExpertDetail } from '../services/adminApi';

function getInitials(name) {
  if (!name) return 'E';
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

export default function ExpertProfileDrawer({
  expertId,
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
    if (!expertId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetchAdminExpertDetail(apiBase, () => headersRef.current(), expertId);
        if (!cancelled) setDetail(res);
      } catch (err) {
        if (!cancelled && toastRef.current) toastRef.current(err.message || 'Could not load expert profile.', 'error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [expertId, apiBase]);

  if (!expertId) return null;

  const ex = detail?.expert;
  const assignments = detail?.assignments || [];
  const meetings = detail?.meetings || [];

  const tabs = [
    { id: 'profile', label: 'Personal & Professional' },
    { id: 'assignments', label: `Assigned Projects (${assignments.length})` },
    { id: 'meetings', label: `Meetings (${meetings.length})` }
  ];

  return (
    <div className="admin-drawer-backdrop" onClick={onClose}>
      <aside className="admin-drawer" onClick={(e) => e.stopPropagation()} aria-label="Expert Profile Drawer">
        <div className="admin-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <div className="admin-avatar" style={{ width: '44px', height: '44px', fontSize: '0.95rem' }}>
              {getInitials(ex?.name)}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800, color: '#101B35' }}>
                  {ex?.name || 'Loading expert...'}
                </h3>
                {ex && (
                  <span className={`badge ${ex.active ? 'badge-success' : 'badge-danger'}`}>
                    {ex.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                )}
              </div>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                {ex?.email || ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expert profile"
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
              Loading expert profile...
            </div>
          ) : !ex ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
              Expert record unavailable.
            </div>
          ) : (
            <>
              {activeTab === 'profile' && (
                <>
                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.7rem' }}>
                      Personal Information
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem', fontSize: '0.84rem' }}>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Full Name</div>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{ex.name}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Email Address</div>
                        <div style={{ fontWeight: 600, color: '#101B35' }}>{ex.email}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Phone Number</div>
                        <div style={{ fontWeight: 600, color: '#101B35' }}>{ex.phoneNumber || 'Not provided'}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Availability</div>
                        <div style={{ fontWeight: 700, color: '#315EDE' }}>{ex.availabilityStatus || 'AVAILABLE'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="admin-drawer-section">
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.7rem' }}>
                      Professional Information & Workload
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem', fontSize: '0.84rem', marginBottom: '0.85rem' }}>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Specialization</div>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{ex.specialization || 'Not specified'}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Qualifications</div>
                        <div style={{ fontWeight: 600, color: '#101B35' }}>{ex.qualifications || 'Not specified'}</div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Experience</div>
                        <div style={{ fontWeight: 600, color: '#101B35' }}>
                          {ex.yearsOfExperience != null ? `${ex.yearsOfExperience} years` : 'Not specified'}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#64748B', fontSize: '0.75rem' }}>Active / Total Projects</div>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{ex.activeProjects} active / {ex.totalProjects} total</div>
                      </div>
                    </div>
                    {ex.bio && (
                      <div style={{ paddingTop: '0.7rem', borderTop: '1px solid #E2E8F0', fontSize: '0.83rem', color: '#334155', lineHeight: 1.55 }}>
                        <strong style={{ display: 'block', marginBottom: '0.25rem', color: '#101B35' }}>Bio</strong>
                        {ex.bio}
                      </div>
                    )}
                    <div style={{ marginTop: '0.7rem', fontSize: '0.73rem', color: '#64748B', fontFamily: 'monospace' }}>
                      ID: {ex.id}
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'assignments' && (
                <div className="admin-drawer-section">
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.75rem' }}>
                    Assigned Projects ({assignments.length})
                  </div>
                  {assignments.length === 0 ? (
                    <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>No projects assigned to this expert yet.</p>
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
                              Student: {a.studentName || '—'} • {a.subject} • Due {formatDateTime(a.deadline)}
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

              {activeTab === 'meetings' && (
                <div className="admin-drawer-section">
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.75rem' }}>
                    Meeting History ({meetings.length})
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
              )}
            </>
          )}
        </div>

        <div className="admin-drawer-footer">
          <div>
            {ex && onRequestToggleStatus && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ color: ex.active ? '#DC2626' : '#16A36A', borderColor: ex.active ? '#FECACA' : '#BBF7D0' }}
                onClick={() => onRequestToggleStatus(ex)}
              >
                {ex.active ? 'Deactivate Account' : 'Activate Account'}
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
