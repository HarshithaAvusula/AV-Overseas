import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../components/StatCard';
import StudentProfileDrawer from '../components/StudentProfileDrawer';
import {
  fetchAdminStudents,
  updateAdminStudent,
  toggleAdminStudentStatus,
  downloadAdminStudentsExport
} from '../services/adminApi';

function getInitials(name) {
  if (!name) return 'S';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatJoinedDate(iso) {
  if (!iso) return 'Not available';
  return new Date(iso).toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export default function Students({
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
  const [sortOption, setSortOption] = useState('createdAt:desc');

  const [data, setData] = useState({
    items: [],
    counts: { totalStudents: 0, totalOrders: 0, activeWorkspaces: 0, activeAccounts: 0 }
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [profileStudentId, setProfileStudentId] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmToggleStudent, setConfirmToggleStudent] = useState(null);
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

  const loadStudents = useCallback(async () => {
    if (!hasLoadedRef.current) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetchAdminStudents(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        status: statusFilter,
        sortBy,
        sortDir
      });
      setData(res);
      hasLoadedRef.current = true;
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load students.', 'error');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [apiBase, debouncedSearch, statusFilter, sortBy, sortDir]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setEditName(student.name || '');
    setEditEmail(student.email || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSavingEdit(true);
    try {
      const res = await updateAdminStudent(apiBase, () => headersRef.current(), editingStudent.id, {
        name: editName,
        email: editEmail
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Student details updated.', 'success');
        setEditingStudent(null);
        loadStudents();
        if (onRefreshGlobal) onRefreshGlobal();
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to update student.', 'error');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmToggleStatus = async () => {
    if (!confirmToggleStudent) return;
    setTogglingStatus(true);
    try {
      const nextActive = !confirmToggleStudent.active;
      const res = await toggleAdminStudentStatus(apiBase, () => headersRef.current(), confirmToggleStudent.id, nextActive);
      if (res.ok) {
        if (toastRef.current) {
          toastRef.current(
            `${confirmToggleStudent.name} is now ${nextActive ? 'Active' : 'Inactive'}.`,
            'success'
          );
        }
        setConfirmToggleStudent(null);
        loadStudents();
        if (onRefreshGlobal) onRefreshGlobal();
      } else {
        if (toastRef.current) toastRef.current('Failed to update account status.', 'error');
      }
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadAdminStudentsExport(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        status: statusFilter
      });
      if (toastRef.current) toastRef.current('Students exported to CSV.', 'success');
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
          <h1 className="admin-page-title">Students Registry</h1>
          <p className="admin-page-subtitle">
            Manage registered students, monitor academic activity, and maintain student account information.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadStudents}
            disabled={refreshing}
            style={{ whiteSpace: 'nowrap' }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExport}
            disabled={exporting}
            style={{ whiteSpace: 'nowrap' }}
          >
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Total Students"
          value={counts.totalStudents ?? 0}
          badgeText="All"
          hint="All registered accounts"
          accent="#315EDE"
        />
        <StatCard
          label="Total Orders"
          value={counts.totalOrders ?? 0}
          badgeText="Orders"
          hint="Across all profiles"
          accent="#475569"
        />
        <StatCard
          label="Active Workspaces"
          value={counts.activeWorkspaces ?? 0}
          badgeText="Active"
          hint="Currently active orders"
          accent="#E9A23B"
        />
        <StatCard
          label="Active Accounts"
          value={counts.activeAccounts ?? 0}
          badgeText="Enabled"
          hint="Accounts currently enabled"
          accent="#16A36A"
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
              placeholder="Search name, email, ID..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Accounts</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>

          <div className="admin-toolbar-meta">
            <select
              className="form-select"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
            >
              <option value="createdAt:desc">Sort: Newest</option>
              <option value="name:asc">Sort: Name (A–Z)</option>
              <option value="orders:desc">Sort: Most Orders</option>
            </select>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>
              {data.items.length} {data.items.length === 1 ? 'student' : 'students'}
            </span>
          </div>
        </div>

        <div className="table-container" style={{ width: '100%', display: 'block', opacity: refreshing ? 0.72 : 1, transition: 'opacity 0.15s ease' }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Joined Date</th>
                <th>Total Orders</th>
                <th>Active Projects</th>
                <th>Account Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {initialLoading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading students registry...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No student accounts match your filter.
                  </td>
                </tr>
              ) : (
                data.items.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                        <div className="admin-avatar">{getInitials(s.name)}</div>
                        <div>
                          <button
                            type="button"
                            onClick={() => setProfileStudentId(s.id)}
                            style={{ background: 'none', border: 'none', padding: 0, fontWeight: 700, fontSize: '0.88rem', color: '#101B35', cursor: 'pointer', textAlign: 'left' }}
                          >
                            {s.name}
                          </button>
                          <div style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: '#64748B' }}>
                            ID: {s.shortId}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.84rem', color: '#334155' }}>{s.email}</td>
                    <td style={{ fontSize: '0.82rem', color: '#475569', whiteSpace: 'nowrap' }}>
                      {formatJoinedDate(s.createdAt)}
                    </td>
                    <td style={{ fontWeight: 700, fontSize: '0.86rem', color: '#101B35' }}>{s.totalOrders}</td>
                    <td style={{ fontWeight: 700, fontSize: '0.86rem', color: s.activeProjects > 0 ? '#315EDE' : '#64748B' }}>
                      {s.activeProjects}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={`badge ${s.active ? 'badge-success' : 'badge-danger'}`}>
                        {s.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem', fontWeight: 600 }}
                          onClick={() => setProfileStudentId(s.id)}
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.76rem' }}
                          onClick={() => handleOpenEdit(s)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{
                            padding: '0.35rem 0.65rem',
                            fontSize: '0.76rem',
                            color: s.active ? '#DC2626' : '#16A36A',
                            borderColor: s.active ? '#FECACA' : '#BBF7D0'
                          }}
                          onClick={() => setConfirmToggleStudent(s)}
                        >
                          {s.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <StudentProfileDrawer
        studentId={profileStudentId}
        apiBase={apiBase}
        headers={headers}
        getStatusLabel={getStatusLabel}
        onClose={() => setProfileStudentId(null)}
        onOpenAssignmentWorkspace={onOpenAssignmentWorkspace}
        onRequestToggleStatus={(student) => setConfirmToggleStudent(student)}
        showToast={showToast}
      />

      {editingStudent && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setEditingStudent(null)}>
          <div className="admin-card" style={{ width: 'min(440px, 92vw)', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 800, color: '#101B35' }}>
              Edit Student Account
            </h3>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.4rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingStudent(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmToggleStudent && (
        <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setConfirmToggleStudent(null)}>
          <div className="admin-card" style={{ width: 'min(420px, 92vw)', padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.08rem', fontWeight: 800, color: '#101B35' }}>
              {confirmToggleStudent.active ? 'Deactivate Student Account?' : 'Activate Student Account?'}
            </h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.86rem', color: '#475569', lineHeight: 1.5 }}>
              {confirmToggleStudent.active
                ? `Deactivating ${confirmToggleStudent.name} will prevent them from signing in until reactivated.`
                : `Activating ${confirmToggleStudent.name} will restore their platform sign-in access.`}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmToggleStudent(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: confirmToggleStudent.active ? '#DC2626' : '#16A36A' }}
                onClick={handleConfirmToggleStatus}
                disabled={togglingStatus}
              >
                {togglingStatus ? 'Updating...' : confirmToggleStudent.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
