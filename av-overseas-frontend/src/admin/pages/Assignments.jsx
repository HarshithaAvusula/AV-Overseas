import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../components/StatCard';
import AssignmentDrawer from '../components/AssignmentDrawer';
import {
  fetchAdminAssignments,
  downloadAdminAssignmentsExport,
  bulkAssignAssignments
} from '../services/adminApi';

const Icon = ({ name, size = 14, color = 'currentColor' }) => {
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
    case 'search':
      return <svg {...p}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;
    case 'download':
      return <svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>;
    case 'refresh':
      return <svg {...p}><polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" /></svg>;
    case 'alert':
      return <svg {...p}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
    case 'clock':
      return <svg {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
    case 'flag':
      return <svg {...p}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>;
    case 'chevLeft':
      return <svg {...p}><polyline points="15 18 9 12 15 6" /></svg>;
    case 'chevRight':
      return <svg {...p}><polyline points="9 18 15 12 9 6" /></svg>;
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
  return { kind: 'normal', label: 'On Track' };
}

function formatShortLocalDate(iso) {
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

export default function Assignments({
  apiBase,
  headers,
  expertsList = [],
  getStatusLabel,
  onOpenFullWorkspace,
  onRefreshGlobal,
  showToast
}) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [deadlineFilter, setDeadlineFilter] = useState('ALL');
  const [expertFilter, setExpertFilter] = useState('ALL');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);

  const [data, setData] = useState({
    items: [],
    totalItems: 0,
    totalPages: 1,
    counts: { total: 0, inProgress: 0, assigned: 0, completed: 0, overdue: 0, dueSoon: 0 },
    subjects: []
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkExpertId, setBulkExpertId] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [drawerAssignmentId, setDrawerAssignmentId] = useState(null);

  // Keep latest callbacks in refs so parent re-renders (e.g. notification polling) never re-trigger fetches or flicker the table.
  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  const hasLoadedRef = useRef(false);
  headersRef.current = headers;
  toastRef.current = showToast;

  const [sortBy, sortDir] = sortOption.split(':');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadAssignments = useCallback(async () => {
    if (!hasLoadedRef.current) {
      setInitialLoading(true);
    } else {
      setRefreshing(true);
    }
    try {
      const res = await fetchAdminAssignments(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        status: statusFilter,
        subject: subjectFilter,
        deadlineFilter,
        expertFilter,
        sortBy,
        sortDir,
        page,
        size: pageSize
      });
      setData(res);
      hasLoadedRef.current = true;
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load tutoring projects.', 'error');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [apiBase, debouncedSearch, statusFilter, subjectFilter, deadlineFilter, expertFilter, sortBy, sortDir, page, pageSize]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleToggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(data.items.map((a) => a.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkAssign = async () => {
    if (!bulkExpertId || selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await bulkAssignAssignments(apiBase, () => headersRef.current(), selectedIds, bulkExpertId);
      if (res.ok) {
        const result = await res.json();
        if (toastRef.current) toastRef.current(`Assigned ${result.updated} project(s) to ${result.expertName}.`, 'success');
        setSelectedIds([]);
        setBulkExpertId('');
        loadAssignments();
        if (onRefreshGlobal) onRefreshGlobal();
      } else {
        if (toastRef.current) toastRef.current('Bulk assignment failed.', 'error');
      }
    } finally {
      setBulkBusy(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await downloadAdminAssignmentsExport(apiBase, () => headersRef.current(), {
        search: debouncedSearch,
        status: statusFilter,
        subject: subjectFilter,
        deadlineFilter,
        expertFilter
      });
      if (toastRef.current) toastRef.current('Filtered assignments exported to CSV.', 'success');
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const counts = data.counts || {};
  const allOnPageSelected = data.items.length > 0 && data.items.every((a) => selectedIds.includes(a.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Tutoring Projects</h1>
          <p className="admin-page-subtitle">Manage assignments, expert allocation and academic progress.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={loadAssignments}
            disabled={refreshing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}
          >
            <Icon name="refresh" size={15} /> {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExport}
            disabled={exporting}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}
          >
            <Icon name="download" size={15} /> {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Total Projects"
          value={counts.total ?? 0}
          badgeText="All"
          hint="All assignments"
          accent="#315EDE"
        />
        <StatCard
          label="In Progress"
          value={counts.inProgress ?? 0}
          badgeText="Active"
          hint="Active work & QA review"
          accent="#E9A23B"
        />
        <StatCard
          label="Assigned"
          value={counts.assigned ?? 0}
          badgeText="Allocated"
          hint="Expert allocated"
          accent="#475569"
        />
        <StatCard
          label="Completed"
          value={counts.completed ?? 0}
          badgeText="Done"
          hint="Finished projects"
          accent="#16A36A"
        />
      </div>

      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-toolbar-search">
            <span style={{ position: 'absolute', left: '0.62rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', display: 'inline-flex', pointerEvents: 'none' }}>
              <Icon name="search" size={14} />
            </span>
            <input
              type="text"
              className="form-input"
              placeholder="Search student, topic, ID..."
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
            <option value="PENDING">Pending Review</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="REQUIREMENT_MEETING">Requirement Session</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ADMIN_REVIEW">QA Review</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            className="form-select"
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Subjects</option>
            {(data.subjects || []).map((subj) => (
              <option key={subj} value={subj}>{subj}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={deadlineFilter}
            onChange={(e) => {
              setDeadlineFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Deadlines</option>
            <option value="OVERDUE">Overdue ({counts.overdue ?? 0})</option>
            <option value="DUE_SOON">Due 48h ({counts.dueSoon ?? 0})</option>
            <option value="UPCOMING">Upcoming</option>
          </select>

          <select
            className="form-select"
            value={expertFilter}
            onChange={(e) => {
              setExpertFilter(e.target.value);
              setPage(0);
            }}
          >
            <option value="ALL">All Allocation</option>
            <option value="ASSIGNED">Expert Assigned</option>
            <option value="UNASSIGNED">Unassigned Only</option>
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
              <option value="student:asc">Sort: Student (A–Z)</option>
              <option value="deadline:asc">Sort: Deadline</option>
              <option value="status:asc">Sort: Status</option>
            </select>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>
              {data.totalItems} {data.totalItems === 1 ? 'result' : 'results'}
            </span>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="admin-bulk-bar">
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#1E3A8A' }}>
              {selectedIds.length} assignment{selectedIds.length > 1 ? 's' : ''} selected
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <select
                className="form-select"
                value={bulkExpertId}
                onChange={(e) => setBulkExpertId(e.target.value)}
                style={{ width: 'auto', minWidth: '210px', padding: '0.38rem 0.65rem', fontSize: '0.8rem' }}
              >
                <option value="">Select Expert for Bulk Assign...</option>
                {expertsList.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.name}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleBulkAssign}
                disabled={!bulkExpertId || bulkBusy}
              >
                {bulkBusy ? 'Assigning...' : 'Bulk Assign Expert'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedIds([])}>
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="table-container" style={{ width: '100%', display: 'block', opacity: refreshing ? 0.72 : 1, transition: 'opacity 0.15s ease' }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: '36px' }}>
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={(e) => handleToggleSelectAll(e.target.checked)}
                    aria-label="Select all assignments on page"
                  />
                </th>
                <th>ID</th>
                <th>Student</th>
                <th>Expert</th>
                <th>Topic & University</th>
                <th>Deadline</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {initialLoading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading assignment records...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No tutoring projects match the selected filters.
                  </td>
                </tr>
              ) : (
                data.items.map((a) => {
                  const dlState = getDeadlineState(a.deadline, a.status);
                  return (
                    <tr key={a.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(a.id)}
                          onChange={() => handleToggleRow(a.id)}
                          aria-label={`Select ${a.referenceCode}`}
                        />
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.78rem', color: '#101B35', background: '#F1F5F9', padding: '0.2rem 0.5rem', borderRadius: '6px', whiteSpace: 'nowrap' }}>
                            {a.referenceCode}
                          </span>
                          {a.adminFlagged && <Icon name="flag" size={13} color="#DC2626" />}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600, fontSize: '0.84rem', color: '#1E293B', whiteSpace: 'nowrap' }}>
                        {a.studentName || '—'}
                      </td>
                      <td style={{ fontSize: '0.84rem', color: a.expertId ? '#1E293B' : '#94A3B8', fontWeight: a.expertId ? 600 : 500, whiteSpace: 'nowrap' }}>
                        {a.expertName || 'Not yet assigned'}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#101B35', fontSize: '0.88rem' }}>{a.title}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '0.15rem' }}>
                          {a.subject} • {a.universityName || '—'}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.22rem', alignItems: 'flex-start' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: dlState.kind === 'overdue' ? '#DC2626' : '#334155', whiteSpace: 'nowrap' }}>
                            {formatShortLocalDate(a.deadline)}
                          </span>
                          {dlState.kind !== 'normal' && (
                            <span className={`admin-deadline-pill ${dlState.kind}`}>
                              <Icon name={dlState.kind === 'overdue' ? 'alert' : 'clock'} size={11} />
                              {dlState.label}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`badge ${STATUS_BADGE_MAP[a.status] || 'badge-info'}`}>
                          {getStatusLabel ? getStatusLabel(a.status) : a.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '0.38rem 0.8rem', fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap' }}
                          onClick={() => setDrawerAssignmentId(a.id)}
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

        <div className="admin-pagination">
          <span>
            Page {page + 1} of {Math.max(1, data.totalPages || 1)} ({data.totalItems} total)
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
            >
              <Icon name="chevLeft" size={14} /> Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page + 1 >= (data.totalPages || 1)}
              onClick={() => setPage((p) => p + 1)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
            >
              Next <Icon name="chevRight" size={14} />
            </button>
          </div>
        </div>
      </div>

      <AssignmentDrawer
        assignmentId={drawerAssignmentId}
        apiBase={apiBase}
        headers={headers}
        expertsList={expertsList}
        getStatusLabel={getStatusLabel}
        onClose={() => setDrawerAssignmentId(null)}
        onUpdated={() => {
          loadAssignments();
          if (onRefreshGlobal) onRefreshGlobal();
        }}
        onOpenFullWorkspace={onOpenFullWorkspace}
        showToast={showToast}
      />
    </div>
  );
}
