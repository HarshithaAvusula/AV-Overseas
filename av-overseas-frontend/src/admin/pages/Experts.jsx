import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../components/StatCard';
import ExpertProfileDrawer from '../components/ExpertProfileDrawer';
import {
  fetchAdminExperts,
  createAdminExpert,
  updateAdminExpert,
  toggleAdminExpertStatus,
  downloadAdminExpertsExport
} from '../services/adminApi';

function getInitials(name) {
  if (!name) return 'E';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVAILABILITY_STYLES = {
  AVAILABLE: { bg: '#DCFCE7', color: '#15803D', label: 'Available' },
  BUSY: { bg: '#FEF3C7', color: '#B45309', label: 'Busy' },
  UNAVAILABLE: { bg: '#FEE2E2', color: '#DC2626', label: 'Unavailable' }
};

export default function Experts({
  apiBase,
  headers,
  getStatusLabel,
  onOpenAssignmentWorkspace,
  onRefreshGlobal,
  showToast
}) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(0);

  const [data, setData] = useState({
    items: [],
    totalItems: 0,
    totalPages: 1,
    counts: { totalExperts: 0, activeExperts: 0, inactiveExperts: 0, assignedProjects: 0 }
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [openMenuId, setOpenMenuId] = useState(null);
  const [profileExpertId, setProfileExpertId] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    qualifications: '',
    yearsOfExperience: '',
    specialization: '',
    bio: '',
    availabilityStatus: 'AVAILABLE'
  });
  const [savingCreate, setSavingCreate] = useState(false);

  const [editingExpert, setEditingExpert] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmToggleExpert, setConfirmToggleExpert] = useState(null);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  const hasLoadedRef = useRef(false);
  headersRef.current = headers;
  toastRef.current = showToast;

  const [sortBy, sortDir] = sortOption.split(':');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  const loadExperts = useCallback(async () => {
    if (!hasLoadedRef.current) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetchAdminExperts(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        status: statusFilter,
        availability: availabilityFilter,
        sortBy,
        sortDir,
        page,
        size: 10
      });
      setData(res);
      hasLoadedRef.current = true;
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load experts.', 'error');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [apiBase, debouncedSearch, statusFilter, availabilityFilter, sortBy, sortDir, page]);

  useEffect(() => {
    loadExperts();
  }, [loadExperts]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSavingCreate(true);
    try {
      const res = await createAdminExpert(apiBase, () => headersRef.current(), {
        ...formState,
        yearsOfExperience: Number(formState.yearsOfExperience)
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Academic expert created successfully.', 'success');
        setShowCreateModal(false);
        setFormState({
          name: '',
          email: '',
          phoneNumber: '',
          qualifications: '',
          yearsOfExperience: '',
          specialization: '',
          bio: '',
          availabilityStatus: 'AVAILABLE'
        });
        loadExperts();
        if (onRefreshGlobal) onRefreshGlobal();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to create expert.', 'error');
      }
    } finally {
      setSavingCreate(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingExpert) return;
    setSavingEdit(true);
    try {
      const res = await updateAdminExpert(apiBase, () => headersRef.current(), editingExpert.id, {
        name: editingExpert.name,
        email: editingExpert.email,
        phoneNumber: editingExpert.phoneNumber || '',
        qualifications: editingExpert.qualifications || '',
        yearsOfExperience: editingExpert.yearsOfExperience !== '' && editingExpert.yearsOfExperience != null
          ? Number(editingExpert.yearsOfExperience)
          : null,
        specialization: editingExpert.specialization || '',
        bio: editingExpert.bio || '',
        availabilityStatus: editingExpert.availabilityStatus || 'AVAILABLE'
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Expert profile updated.', 'success');
        setEditingExpert(null);
        loadExperts();
        if (onRefreshGlobal) onRefreshGlobal();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to update expert.', 'error');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmToggle = async () => {
    if (!confirmToggleExpert) return;
    setTogglingStatus(true);
    try {
      const nextActive = !confirmToggleExpert.active;
      const res = await toggleAdminExpertStatus(apiBase, () => headersRef.current(), confirmToggleExpert.id, nextActive);
      if (res.ok) {
        if (toastRef.current) {
          toastRef.current(`${confirmToggleExpert.name} is now ${nextActive ? 'Active' : 'Inactive'}.`, 'success');
        }
        setConfirmToggleExpert(null);
        loadExperts();
        if (onRefreshGlobal) onRefreshGlobal();
      } else {
        if (toastRef.current) toastRef.current('Failed to update expert status.', 'error');
      }
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadAdminExpertsExport(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        status: statusFilter
      });
      if (toastRef.current) toastRef.current('Experts registry exported to CSV.', 'success');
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
          <h1 className="admin-page-title">Academic Experts Registry</h1>
          <p className="admin-page-subtitle">
            Manage expert profiles, availability, workload and account access.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadExperts}
            disabled={refreshing}
            style={{ whiteSpace: 'nowrap' }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExport}
            disabled={exporting}
            style={{ whiteSpace: 'nowrap' }}
          >
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
            style={{ whiteSpace: 'nowrap' }}
          >
            + Create Expert
          </button>
        </div>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Total Experts"
          value={counts.totalExperts ?? 0}
          badgeText="All"
          hint="Registered profiles"
          accent="#315EDE"
        />
        <StatCard
          label="Active Experts"
          value={counts.activeExperts ?? 0}
          badgeText="Enabled"
          hint="Can access the platform"
          accent="#16A36A"
        />
        <StatCard
          label="Inactive Experts"
          value={counts.inactiveExperts ?? 0}
          badgeText="Disabled"
          hint="Access disabled"
          accent="#DC2626"
        />
        <StatCard
          label="Assigned Projects"
          value={counts.assignedProjects ?? 0}
          badgeText="Workload"
          hint="Across all listed assignments"
          accent="#E9A23B"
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
              placeholder="Search name, email, specialization..."
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(0);
              }}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>

          <select
            className="form-select"
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Availability</option>
            <option value="AVAILABLE">Available</option>
            <option value="BUSY">Busy</option>
            <option value="UNAVAILABLE">Unavailable</option>
          </select>

          <div className="admin-toolbar-meta">
            <select
              className="form-select"
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value);
                setPage(0);
              }}
            >
              <option value="createdAt:desc">Sort: Newest</option>
              <option value="name:asc">Sort: Name (A–Z)</option>
              <option value="workload:desc">Sort: Most Active Work</option>
            </select>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>
              {data.totalItems} {data.totalItems === 1 ? 'expert' : 'experts'}
            </span>
          </div>
        </div>

        <div className="table-container" style={{ width: '100%', display: 'block', opacity: refreshing ? 0.72 : 1, transition: 'opacity 0.15s ease' }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Expert</th>
                <th>Email</th>
                <th>Specialization</th>
                <th>Assigned Projects</th>
                <th>Availability</th>
                <th>Account Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {initialLoading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading academic experts...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No experts match your filter.
                  </td>
                </tr>
              ) : (
                data.items.map((ex) => {
                  const avail = AVAILABILITY_STYLES[ex.availabilityStatus] || AVAILABILITY_STYLES.AVAILABLE;
                  return (
                    <tr key={ex.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                          <div className="admin-avatar">{getInitials(ex.name)}</div>
                          <div>
                            <button
                              type="button"
                              onClick={() => setProfileExpertId(ex.id)}
                              style={{ background: 'none', border: 'none', padding: 0, fontWeight: 700, fontSize: '0.88rem', color: '#101B35', cursor: 'pointer', textAlign: 'left' }}
                            >
                              {ex.name}
                            </button>
                            <div style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#64748B' }}>
                              ID: {ex.shortId}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.84rem', color: '#334155' }}>{ex.email}</td>
                      <td style={{ fontSize: '0.83rem', color: ex.specialization ? '#101B35' : '#94A3B8' }}>
                        {ex.specialization || 'Not specified'}
                      </td>
                      <td style={{ fontSize: '0.83rem', whiteSpace: 'nowrap' }}>
                        <strong style={{ color: '#315EDE' }}>{ex.activeProjects}</strong> active / {ex.totalProjects} total
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ display: 'inline-block', padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.74rem', fontWeight: 700, background: avail.bg, color: avail.color }}>
                          {avail.label}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`badge ${ex.active ? 'badge-success' : 'badge-danger'}`}>
                          {ex.active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div className="admin-kebab-wrap" style={{ display: 'inline-block' }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="admin-kebab-btn"
                            aria-label={`Actions for ${ex.name}`}
                            onClick={() => setOpenMenuId(openMenuId === ex.id ? null : ex.id)}
                          >
                            ⋮
                          </button>
                          {openMenuId === ex.id && (
                            <div className="admin-kebab-menu">
                              <button
                                type="button"
                                className="admin-kebab-item"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setProfileExpertId(ex.id);
                                }}
                              >
                                View Profile
                              </button>
                              <button
                                type="button"
                                className="admin-kebab-item"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setEditingExpert({ ...ex });
                                }}
                              >
                                Edit Expert
                              </button>
                              <button
                                type="button"
                                className="admin-kebab-item"
                                style={{ color: ex.active ? '#DC2626' : '#16A36A' }}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmToggleExpert(ex);
                                }}
                              >
                                {ex.active ? 'Deactivate Account' : 'Activate Account'}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ExpertProfileDrawer
        expertId={profileExpertId}
        apiBase={apiBase}
        headers={headers}
        getStatusLabel={getStatusLabel}
        onClose={() => setProfileExpertId(null)}
        onOpenAssignmentWorkspace={onOpenAssignmentWorkspace}
        onRequestToggleStatus={(expert) => setConfirmToggleExpert(expert)}
        showToast={showToast}
      />

      {showCreateModal && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setShowCreateModal(false)}>
          <div className="admin-card" style={{ width: 'min(560px, 94vw)', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', fontWeight: 800, color: '#101B35' }}>
              Create Academic Expert
            </h3>
            <form onSubmit={handleCreateSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <div>
                <label className="form-label">Full Name *</label>
                <input className="form-input" required value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Email Address *</label>
                <input type="email" className="form-input" required value={formState.email} onChange={(e) => setFormState({ ...formState, email: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={formState.phoneNumber} onChange={(e) => setFormState({ ...formState, phoneNumber: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Years of Experience *</label>
                <input type="number" min="0" className="form-input" required value={formState.yearsOfExperience} onChange={(e) => setFormState({ ...formState, yearsOfExperience: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Qualifications *</label>
                <input className="form-input" required placeholder="e.g. Ph.D. Computer Science" value={formState.qualifications} onChange={(e) => setFormState({ ...formState, qualifications: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Specialization *</label>
                <input className="form-input" required placeholder="e.g. Java, Spring Boot, AI" value={formState.specialization} onChange={(e) => setFormState({ ...formState, specialization: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Availability *</label>
                <select className="form-select" value={formState.availabilityStatus} onChange={(e) => setFormState({ ...formState, availabilityStatus: e.target.value })}>
                  <option value="AVAILABLE">Available</option>
                  <option value="BUSY">Busy</option>
                  <option value="UNAVAILABLE">Unavailable</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Professional Bio *</label>
                <textarea className="form-textarea" rows="3" required value={formState.bio} onChange={(e) => setFormState({ ...formState, bio: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingCreate}>
                  {savingCreate ? 'Creating...' : 'Create Expert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingExpert && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setEditingExpert(null)}>
          <div className="admin-card" style={{ width: 'min(560px, 94vw)', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', fontWeight: 800, color: '#101B35' }}>
              Edit Expert Profile
            </h3>
            <form onSubmit={handleEditSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <div>
                <label className="form-label">Full Name *</label>
                <input className="form-input" required value={editingExpert.name || ''} onChange={(e) => setEditingExpert({ ...editingExpert, name: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Email Address *</label>
                <input type="email" className="form-input" required value={editingExpert.email || ''} onChange={(e) => setEditingExpert({ ...editingExpert, email: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={editingExpert.phoneNumber || ''} onChange={(e) => setEditingExpert({ ...editingExpert, phoneNumber: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Years of Experience</label>
                <input type="number" min="0" className="form-input" value={editingExpert.yearsOfExperience ?? ''} onChange={(e) => setEditingExpert({ ...editingExpert, yearsOfExperience: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Qualifications</label>
                <input className="form-input" value={editingExpert.qualifications || ''} onChange={(e) => setEditingExpert({ ...editingExpert, qualifications: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Specialization</label>
                <input className="form-input" value={editingExpert.specialization || ''} onChange={(e) => setEditingExpert({ ...editingExpert, specialization: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Availability</label>
                <select className="form-select" value={editingExpert.availabilityStatus || 'AVAILABLE'} onChange={(e) => setEditingExpert({ ...editingExpert, availabilityStatus: e.target.value })}>
                  <option value="AVAILABLE">Available</option>
                  <option value="BUSY">Busy</option>
                  <option value="UNAVAILABLE">Unavailable</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Professional Bio</label>
                <textarea className="form-textarea" rows="3" value={editingExpert.bio || ''} onChange={(e) => setEditingExpert({ ...editingExpert, bio: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingExpert(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmToggleExpert && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setConfirmToggleExpert(null)}>
          <div className="admin-card" style={{ width: 'min(440px, 92vw)', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.08rem', fontWeight: 800, color: '#101B35' }}>
              {confirmToggleExpert.active ? 'Deactivate Expert Account?' : 'Activate Expert Account?'}
            </h3>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
              {confirmToggleExpert.active
                ? `Deactivating ${confirmToggleExpert.name} will disable their platform access.`
                : `Activating ${confirmToggleExpert.name} will restore their platform access.`}
            </p>
            {confirmToggleExpert.active && confirmToggleExpert.activeProjects > 0 && (
              <div style={{ background: '#FEF3C7', border: '1px solid #FDE68A', color: '#92400E', borderRadius: '8px', padding: '0.65rem 0.8rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
                <strong>Workload Warning:</strong> This expert currently has <strong>{confirmToggleExpert.activeProjects}</strong> active assignment(s). Please review or reassign affected work in Assignments.
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmToggleExpert(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: confirmToggleExpert.active ? '#DC2626' : '#16A36A' }}
                onClick={handleConfirmToggle}
                disabled={togglingStatus}
              >
                {togglingStatus ? 'Updating...' : confirmToggleExpert.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
