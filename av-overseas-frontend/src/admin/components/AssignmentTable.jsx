import React, { useState } from 'react';

export default function AssignmentTable({
  assignments,
  studentsList,
  expertsList,
  getStatusLabel,
  localizeTime,
  onOpenWorkspace,
  onAssignExpert,
  onRescheduleDeadline,
  onUpdatePriority
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [assignModalItem, setAssignModalItem] = useState(null);
  const [selectedExpertId, setSelectedExpertId] = useState('');
  const [deadlineModalItem, setDeadlineModalItem] = useState(null);
  const [newDeadline, setNewDeadline] = useState('');
  const [saving, setSaving] = useState(false);

  const now = new Date();

  const getPriorityBadge = (priority, flagged) => {
    const p = (priority || 'MEDIUM').toUpperCase();
    const bg = p === 'HIGH' ? '#FEE2E2' : p === 'LOW' ? '#E0F2FE' : '#FEF3C7';
    const color = p === 'HIGH' ? '#B91C1C' : p === 'LOW' ? '#0369A1' : '#B45309';
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
        <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.16rem 0.5rem', borderRadius: '999px', background: bg, color }}>
          {p}
        </span>
        {flagged && <span title="Flagged for Admin attention" style={{ fontSize: '0.75rem' }}>🚩</span>}
      </div>
    );
  };

  return (
    <>
      <div className="table-container" style={{ overflowX: 'auto' }}>
        <table className="premium-table" style={{ margin: 0 }}>
          <thead>
            <tr>
              <th>Ref ID</th>
              <th>Student</th>
              <th>Subject</th>
              <th>Assignment</th>
              <th>Expert</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Priority</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {assignments.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: '#64748B', fontSize: '0.85rem' }}>
                  No assignments match your current filters.
                </td>
              </tr>
            ) : (
              assignments.map((a) => {
                const studentName = studentsList.find((s) => s.id === a.studentId)?.name || '—';
                const expertName = a.expertId
                  ? (expertsList.find((e) => e.id === a.expertId)?.name || 'Assigned')
                  : 'Not yet assigned';
                const isDone = ['COMPLETED', 'CLOSED'].includes(a.status);
                const isOverdue = a.deadline && new Date(a.deadline) < now && !isDone;

                return (
                  <tr key={a.id}>
                    <td style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#64748B' }}>
                      #{a.id?.slice(0, 8)}
                    </td>
                    <td style={{ fontWeight: 600, fontSize: '0.84rem' }}>{studentName}</td>
                    <td><span className="badge badge-info">{a.subject}</span></td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#101B35' }}>{a.title}</div>
                      {a.universityName && (
                        <div style={{ fontSize: '0.72rem', color: '#64748B' }}>{a.universityName}</div>
                      )}
                    </td>
                    <td style={{ fontSize: '0.83rem', color: a.expertId ? '#101B35' : '#94A3B8' }}>
                      {expertName}
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>
                      <div>{localizeTime(a.deadline)}</div>
                      {isOverdue && (
                        <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#DC2626' }}>OVERDUE</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${a.status === 'PENDING_PAYMENT' ? 'badge-danger' : ['COMPLETED', 'CLOSED'].includes(a.status) ? 'badge-success' : 'badge-pending'}`}>
                        {getStatusLabel(a.status)}
                      </span>
                    </td>
                    <td>{getPriorityBadge(a.priority, a.adminFlagged)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="admin-kebab-wrap">
                        <button
                          type="button"
                          className="admin-kebab-btn"
                          title="Assignment Actions"
                          onClick={() => setOpenMenuId(openMenuId === a.id ? null : a.id)}
                        >
                          ⋮
                        </button>
                        {openMenuId === a.id && (
                          <div className="admin-kebab-menu">
                            <button
                              type="button"
                              className="admin-kebab-item"
                              onClick={() => { setOpenMenuId(null); onOpenWorkspace(a); }}
                            >
                              Open Workspace
                            </button>
                            <button
                              type="button"
                              className="admin-kebab-item"
                              onClick={() => {
                                setOpenMenuId(null);
                                setSelectedExpertId(a.expertId || '');
                                setAssignModalItem(a);
                              }}
                            >
                              {a.expertId ? 'Change Expert' : 'Assign Expert'}
                            </button>
                            <button
                              type="button"
                              className="admin-kebab-item"
                              onClick={() => {
                                setOpenMenuId(null);
                                setNewDeadline(a.deadline ? new Date(a.deadline).toISOString().slice(0, 16) : '');
                                setDeadlineModalItem(a);
                              }}
                            >
                              Reschedule Deadline
                            </button>
                            <button
                              type="button"
                              className="admin-kebab-item"
                              onClick={() => {
                                setOpenMenuId(null);
                                const nextPriority = a.priority === 'HIGH' ? 'MEDIUM' : 'HIGH';
                                onUpdatePriority(a.id, { priority: nextPriority });
                              }}
                            >
                              Set Priority: {a.priority === 'HIGH' ? 'Medium' : 'High'}
                            </button>
                            <button
                              type="button"
                              className="admin-kebab-item"
                              onClick={() => {
                                setOpenMenuId(null);
                                onUpdatePriority(a.id, { adminFlagged: !a.adminFlagged });
                              }}
                            >
                              {a.adminFlagged ? 'Clear Attention Flag' : 'Flag for Attention'}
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

      {/* Assign / Change Expert Modal */}
      {assignModalItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(16, 27, 53, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1100 }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '400px', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              {assignModalItem.expertId ? 'Change Assigned Expert' : 'Assign Expert'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '1rem' }}>
              {assignModalItem.title}
            </p>
            <select
              className="form-select"
              value={selectedExpertId}
              onChange={(e) => setSelectedExpertId(e.target.value)}
              style={{ marginBottom: '1.25rem' }}
            >
              <option value="">-- Select Expert --</option>
              {expertsList.map((exp) => (
                <option key={exp.id} value={exp.id}>{exp.name} ({exp.email})</option>
              ))}
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setAssignModalItem(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!selectedExpertId || saving}
                onClick={async () => {
                  setSaving(true);
                  await onAssignExpert(assignModalItem.id, selectedExpertId);
                  setSaving(false);
                  setAssignModalItem(null);
                }}
              >
                {saving ? 'Assigning...' : 'Save Expert'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Deadline Modal */}
      {deadlineModalItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(16, 27, 53, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1100 }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '400px', padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem' }}>Reschedule Deadline</h3>
            <p style={{ fontSize: '0.82rem', color: '#64748B', marginBottom: '1rem' }}>{deadlineModalItem.title}</p>
            <input
              type="datetime-local"
              className="form-input"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              style={{ marginBottom: '1.25rem' }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setDeadlineModalItem(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!newDeadline || saving}
                onClick={async () => {
                  setSaving(true);
                  await onRescheduleDeadline(deadlineModalItem.id, new Date(newDeadline).toISOString());
                  setSaving(false);
                  setDeadlineModalItem(null);
                }}
              >
                {saving ? 'Updating...' : 'Save Deadline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
