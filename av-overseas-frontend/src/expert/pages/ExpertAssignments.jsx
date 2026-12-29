import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../../admin/components/StatCard';

function getDeadlineState(deadlineIso, status) {
  if (!deadlineIso) return { kind: 'normal', label: 'Scheduled' };
  const done = ['COMPLETED', 'DELIVERED', 'CLOSED'].includes(status);
  const diffHours = (new Date(deadlineIso).getTime() - Date.now()) / (1000 * 60 * 60);
  if (!done && diffHours < 0) return { kind: 'overdue', label: 'Overdue' };
  if (!done && diffHours <= 48) return { kind: 'soon', label: 'Due Soon' };
  return { kind: 'normal', label: 'On Track' };
}

function formatLocalDateTime(iso) {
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

export default function ExpertAssignments({
  apiBase,
  headers,
  getStatusLabel,
  onOpenWorkspace,
  showToast
}) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [data, setData] = useState({
    items: [],
    counts: { total: 0, assigned: 0, inProgress: 0, completed: 0 }
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  const hasLoadedRef = useRef(false);
  headersRef.current = headers;
  toastRef.current = showToast;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadAssignments = useCallback(async () => {
    if (!hasLoadedRef.current) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const qs = new URLSearchParams();
      if (debouncedSearch) qs.set('search', debouncedSearch);
      if (statusFilter && statusFilter !== 'ALL') qs.set('status', statusFilter);
      const res = await fetch(`${apiBase}/expert/assignments?${qs.toString()}`, { headers: headersRef.current() });
      if (res.ok) {
        setData(await res.json());
        hasLoadedRef.current = true;
      }
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [apiBase, debouncedSearch, statusFilter]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleStartWork = async (id) => {
    const res = await fetch(`${apiBase}/expert/assignments/${id}/start`, {
      method: 'PATCH',
      headers: headersRef.current()
    });
    if (res.ok) {
      if (toastRef.current) toastRef.current('Assignment moved to In Progress.', 'success');
      loadAssignments();
    } else {
      if (toastRef.current) toastRef.current('Unable to update assignment status.', 'error');
    }
  };

  const counts = data.counts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Tutoring Projects Workspace</h1>
          <p className="admin-page-subtitle">{counts.total ?? 0} assigned projects • Sorted by nearest deadline first</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadAssignments} disabled={refreshing}>
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="admin-projects-kpi-grid cols-3">
        <StatCard
          label="Assigned"
          value={counts.assigned ?? 0}
          badgeText="Assigned"
          hint="Ready to start"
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
          label="Completed"
          value={counts.completed ?? 0}
          badgeText="Done"
          hint="Successfully concluded"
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
              placeholder="Search student, topic, university..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ADMIN_REVIEW">Admin Review</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <div className="admin-toolbar-meta">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>
              {data.items.length} {data.items.length === 1 ? 'record' : 'records'}
            </span>
          </div>
        </div>

        <div className="table-container" style={{ width: '100%', display: 'block', opacity: refreshing ? 0.72 : 1 }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Subject</th>
                <th>Topic</th>
                <th>University</th>
                <th>Priority</th>
                <th>Deadline</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {initialLoading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading assigned projects...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No assigned projects match your filter.
                  </td>
                </tr>
              ) : (
                data.items.map((a) => {
                  const dl = getDeadlineState(a.deadline, a.status);
                  return (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{a.studentName}</td>
                      <td><span className="badge badge-info">{a.subject}</span></td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#101B35' }}>{a.title}</div>
                        <div style={{ fontSize: '0.73rem', color: '#64748B' }}>
                          Updated: {formatLocalDateTime(a.updatedAt)}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.83rem', color: '#475569' }}>{a.universityName || '—'}</td>
                      <td>
                        <span className={`badge ${a.priority === 'HIGH' ? 'badge-danger' : 'badge-pending'}`}>
                          {a.priority || 'MEDIUM'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: dl.kind === 'overdue' ? '#DC2626' : '#334155' }}>
                          {formatLocalDateTime(a.deadline)}
                        </div>
                        {dl.kind !== 'normal' && (
                          <span className={`admin-deadline-pill ${dl.kind}`}>{dl.label}</span>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="badge badge-info">
                          {getStatusLabel ? getStatusLabel(a.status) : a.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem', alignItems: 'center' }}>
                          {a.status === 'ASSIGNED' && (
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
                              onClick={() => handleStartWork(a.id)}
                            >
                              Start Work
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', fontWeight: 600 }}
                            onClick={() => onOpenWorkspace && onOpenWorkspace(a)}
                          >
                            Open Workspace
                          </button>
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
    </div>
  );
}
