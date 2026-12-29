import React from 'react';

export default function AssignmentFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  subjectFilter,
  setSubjectFilter,
  expertFilter,
  setExpertFilter,
  deadlineFilter,
  setDeadlineFilter,
  subjects,
  onExportCsv
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', marginBottom: '0.9rem' }}>
      <input
        type="text"
        className="form-input"
        placeholder="Search student, expert, topic, or ID..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{ flex: '1 1 210px', padding: '0.42rem 0.75rem', fontSize: '0.82rem' }}
      />

      <select
        className="form-select"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        style={{ width: 'auto', padding: '0.42rem 0.7rem', fontSize: '0.8rem' }}
      >
        <option value="ALL">All Statuses</option>
        <option value="PENDING_PAYMENT">Pending</option>
        <option value="ASSIGNED">Assigned</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="ADMIN_REVIEW">Admin Review</option>
        <option value="COMPLETED">Completed</option>
        <option value="CLOSED">Closed</option>
      </select>

      <select
        className="form-select"
        value={subjectFilter}
        onChange={(e) => setSubjectFilter(e.target.value)}
        style={{ width: 'auto', padding: '0.42rem 0.7rem', fontSize: '0.8rem' }}
      >
        <option value="ALL">All Subjects</option>
        {subjects.map((sub) => (
          <option key={sub} value={sub}>{sub}</option>
        ))}
      </select>

      <select
        className="form-select"
        value={expertFilter}
        onChange={(e) => setExpertFilter(e.target.value)}
        style={{ width: 'auto', padding: '0.42rem 0.7rem', fontSize: '0.8rem' }}
      >
        <option value="ALL">All Allocation</option>
        <option value="ASSIGNED">Expert Assigned</option>
        <option value="UNASSIGNED">Unassigned Only</option>
      </select>

      <select
        className="form-select"
        value={deadlineFilter}
        onChange={(e) => setDeadlineFilter(e.target.value)}
        style={{ width: 'auto', padding: '0.42rem 0.7rem', fontSize: '0.8rem' }}
      >
        <option value="ALL">All Deadlines</option>
        <option value="OVERDUE">Overdue Only</option>
        <option value="UPCOMING">Upcoming</option>
      </select>

      <button
        type="button"
        className="btn btn-secondary"
        style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
        onClick={onExportCsv}
      >
        Export CSV
      </button>
    </div>
  );
}
