import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../components/StatCard';
import ConversationWorkspace from '../components/ConversationWorkspace';
import { fetchAdminConversations } from '../services/adminApi';

function getInitials(name) {
  if (!name) return 'S';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDateTime(iso) {
  if (!iso) return 'No messages yet';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

export default function MessagesPage({
  apiBase,
  headers,
  studentsList = [],
  expertsList = [],
  getStatusLabel,
  onOpenAssignmentWorkspace,
  showToast
}) {
  const [tab, setTab] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [studentFilter, setStudentFilter] = useState('ALL');
  const [expertFilter, setExpertFilter] = useState('ALL');

  const [data, setData] = useState({
    items: [],
    counts: { totalConversations: 0, activeConversations: 0, completedProjects: 0, totalUnreadMessages: 0 }
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  const hasLoadedRef = useRef(false);
  headersRef.current = headers;
  toastRef.current = showToast;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput), 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadConversations = useCallback(async () => {
    if (!hasLoadedRef.current) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetchAdminConversations(apiBase, () => headersRef.current(), {
        tab,
        search: debouncedSearch,
        status: statusFilter,
        studentId: studentFilter,
        expertId: expertFilter
      });
      setData(res);
      hasLoadedRef.current = true;
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load conversations.', 'error');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [apiBase, tab, debouncedSearch, statusFilter, studentFilter, expertFilter]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const counts = data.counts || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Your Conversations</h1>
          <p className="admin-page-subtitle">Monitor student–expert communication across all academic projects.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadConversations} disabled={refreshing}>
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Total Conversations"
          value={counts.totalConversations ?? 0}
          badgeText="All"
          hint="Across all assignments"
          accent="#315EDE"
        />
        <StatCard
          label="Active Conversations"
          value={counts.activeConversations ?? 0}
          badgeText="Active"
          hint="Non-completed projects"
          accent="#16A36A"
        />
        <StatCard
          label="Completed Projects"
          value={counts.completedProjects ?? 0}
          badgeText="Archived"
          hint="Historical conversations"
          accent="#475569"
        />
        <StatCard
          label="Unread Messages"
          value={counts.totalUnreadMessages ?? 0}
          badgeText="Unread"
          hint="Unread across threads"
          accent="#E9A23B"
        />
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.9rem', flexWrap: 'wrap' }}>
          {[
            { id: 'ALL', label: 'All Conversations' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'UNREAD', label: 'Unread' },
            { id: 'ARCHIVED', label: 'Archived' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-drawer-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="admin-toolbar">
          <div className="admin-toolbar-search">
            <span style={{ position: 'absolute', left: '0.62rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '0.8rem', pointerEvents: 'none' }}>
              🔍
            </span>
            <input
              type="text"
              className="form-input"
              placeholder="Search student, expert, project..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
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

          <div className="admin-toolbar-meta">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569', whiteSpace: 'nowrap' }}>
              {data.items.length} {data.items.length === 1 ? 'conversation' : 'conversations'}
            </span>
          </div>
        </div>

        <div className="table-container" style={{ width: '100%', display: 'block', opacity: refreshing ? 0.72 : 1 }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Subject</th>
                <th>Project</th>
                <th>Assigned Expert</th>
                <th>Project Status</th>
                <th>Last Activity</th>
                <th>Unread</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {initialLoading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading conversations...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No conversations match your filter.
                  </td>
                </tr>
              ) : (
                data.items.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div className="admin-avatar" style={{ width: '30px', height: '30px', fontSize: '0.72rem' }}>
                          {getInitials(c.studentName)}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.84rem', color: '#101B35', whiteSpace: 'nowrap' }}>
                          {c.studentName}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: '#475569' }}>{c.subject}</td>
                    <td style={{ fontWeight: 700, color: '#101B35', fontSize: '0.86rem' }}>{c.title}</td>
                    <td style={{ fontSize: '0.83rem', color: c.expertId ? '#1E293B' : '#94A3B8', whiteSpace: 'nowrap' }}>
                      {c.expertName || 'Not yet assigned'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="badge badge-info">
                        {getStatusLabel ? getStatusLabel(c.status) : c.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                      {formatDateTime(c.lastActivity)}
                    </td>
                    <td>
                      {c.unreadCount > 0 ? (
                        <span className="badge badge-danger">{c.unreadCount}</span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>0</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', fontWeight: 600 }}
                        onClick={() => setActiveConversationId(c.id)}
                      >
                        Open Chat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConversationWorkspace
        assignmentId={activeConversationId}
        apiBase={apiBase}
        headers={headers}
        getStatusLabel={getStatusLabel}
        onClose={() => setActiveConversationId(null)}
        onOpenAssignmentWorkspace={onOpenAssignmentWorkspace}
        onUpdated={loadConversations}
        showToast={showToast}
      />
    </div>
  );
}
