import React, { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import StatusChart from '../components/StatusChart';
import AssignmentFilters from '../components/AssignmentFilters';
import AssignmentTable from '../components/AssignmentTable';
import ActivityTimeline from '../components/ActivityTimeline';
import {
  fetchAdminSummary,
  fetchAdminAnalytics,
  fetchAdminActivity,
  rescheduleAssignmentDeadline,
  updateAssignmentPriority,
  exportAssignmentsCsv
} from '../services/adminApi';

export default function AdminDashboard({
  apiBase,
  headers,
  assignments,
  studentsList,
  expertsList,
  getStatusLabel,
  localizeTime,
  onOpenWorkspace,
  onRefreshAll,
  onNavigate
}) {
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [expertFilter, setExpertFilter] = useState('ALL');
  const [deadlineFilter, setDeadlineFilter] = useState('ALL');

  const loadAdminData = async () => {
    const [sum, ana, act] = await Promise.all([
      fetchAdminSummary(apiBase, headers),
      fetchAdminAnalytics(apiBase, headers),
      fetchAdminActivity(apiBase, headers)
    ]);
    if (sum) setSummary(sum);
    if (ana) setAnalytics(ana);
    if (act) setActivities(act);
  };

  useEffect(() => {
    loadAdminData();
  }, [assignments.length]);

  const handleAssignExpert = async (assignmentId, expertId) => {
    const res = await fetch(`${apiBase}/assignments/${assignmentId}/assign-expert?expertId=${expertId}`, {
      method: 'POST',
      headers: headers()
    });
    if (res.ok) {
      await onRefreshAll();
      await loadAdminData();
    }
  };

  const handleRescheduleDeadline = async (assignmentId, isoDeadline) => {
    const res = await rescheduleAssignmentDeadline(apiBase, headers, assignmentId, isoDeadline);
    if (res.ok) {
      await onRefreshAll();
      await loadAdminData();
    }
  };

  const handleUpdatePriority = async (assignmentId, payload) => {
    const res = await updateAssignmentPriority(apiBase, headers, assignmentId, payload);
    if (res.ok) {
      await onRefreshAll();
      await loadAdminData();
    }
  };

  const now = new Date();
  const subjects = [...new Set(assignments.map((a) => a.subject).filter(Boolean))];

  const filteredAssignments = assignments.filter((a) => {
    const studentName = studentsList.find((s) => s.id === a.studentId)?.name || '';
    const expertName = a.expertId ? (expertsList.find((e) => e.id === a.expertId)?.name || '') : '';
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (a.title || '').toLowerCase().includes(q) ||
      (a.subject || '').toLowerCase().includes(q) ||
      (a.id || '').toLowerCase().includes(q) ||
      studentName.toLowerCase().includes(q) ||
      expertName.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchesSubject = subjectFilter === 'ALL' || a.subject === subjectFilter;
    const matchesExpert =
      expertFilter === 'ALL' ||
      (expertFilter === 'ASSIGNED' && !!a.expertId) ||
      (expertFilter === 'UNASSIGNED' && !a.expertId);

    const isDone = ['COMPLETED', 'CLOSED'].includes(a.status);
    const isOverdue = a.deadline && new Date(a.deadline) < now && !isDone;
    const matchesDeadline =
      deadlineFilter === 'ALL' ||
      (deadlineFilter === 'OVERDUE' && isOverdue) ||
      (deadlineFilter === 'UPCOMING' && !isOverdue);

    return matchesSearch && matchesStatus && matchesSubject && matchesExpert && matchesDeadline;
  });

  // Live fallback counts if backend endpoint hasn't restarted yet
  const totalCount = summary?.totalAssignments ?? assignments.length;
  const pendingCount = summary?.pendingRequests ?? assignments.filter((a) => ['PENDING_PAYMENT', 'PAID'].includes(a.status)).length;
  const unassignedCount = summary?.unassignedCases ?? assignments.filter((a) => !a.expertId).length;
  const studentsCount = summary?.registeredStudents ?? studentsList.length;
  const expertsCount = summary?.registeredExperts ?? expertsList.length;
  const completedCount = summary?.completedAssignments ?? assignments.filter((a) => ['COMPLETED', 'CLOSED'].includes(a.status)).length;
  const overdueCount = summary?.overdueAssignments ?? assignments.filter((a) => a.deadline && new Date(a.deadline) < now && !['COMPLETED', 'CLOSED'].includes(a.status)).length;
  const meetingsTodayCount = summary?.meetingsToday ?? 0;

  return (
    <div>
      {/* Top Action Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#101B35', margin: 0 }}>
            Administration Dashboard
          </h2>
          <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
            Operational overview, live analytics, and assignment management
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }} onClick={() => onNavigate('experts')}>
            Manage Experts
          </button>
          <button type="button" className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem', background: '#315EDE' }} onClick={() => onNavigate('meetings')}>
            View Meetings
          </button>
        </div>
      </div>

      {/* 8 Live Operational KPI Cards */}
      <div className="admin-kpi-grid">
        <StatCard label="Total Assignments" value={totalCount} hint="All time orders" accent="#315EDE" badgeText="All time" />
        <StatCard label="Pending Requests" value={pendingCount} hint="Submitted awaiting review" accent="#E9A23B" badgeText={pendingCount > 0 ? 'Attention' : 'Clear'} />
        <StatCard label="Unassigned Cases" value={unassignedCount} hint="Awaiting expert allocation" accent="#6366F1" />
        <StatCard label="Registered Students" value={studentsCount} hint="Student accounts" accent="#0891B2" />
        <StatCard label="Registered Experts" value={expertsCount} hint="Domain mentors" accent="#101B35" />
        <StatCard label="Completed Cases" value={completedCount} hint="Delivered & closed" accent="#16A36A" />
        <StatCard label="Overdue Deadlines" value={overdueCount} hint="Past target deadline" accent="#DC2626" badgeText={overdueCount > 0 ? 'Action' : 'On track'} />
        <StatCard label="Meetings Today" value={meetingsTodayCount} hint="Scheduled for today" accent="#0EA5E9" />
      </div>

      {/* Assignment Analytics & Expert Workload */}
      <StatusChart analytics={analytics} />

      {/* Queue + Recent Platform Activity */}
      <div className="admin-dashboard-bottom">
        <div className="admin-card" style={{ padding: '1.15rem 1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#101B35', margin: 0 }}>
                All Requests Queue
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                Showing {filteredAssignments.length} of {assignments.length} assignments
              </span>
            </div>
          </div>

          <AssignmentFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            subjectFilter={subjectFilter}
            setSubjectFilter={setSubjectFilter}
            expertFilter={expertFilter}
            setExpertFilter={setExpertFilter}
            deadlineFilter={deadlineFilter}
            setDeadlineFilter={setDeadlineFilter}
            subjects={subjects}
            onExportCsv={() => exportAssignmentsCsv(filteredAssignments, studentsList, expertsList)}
          />

          <AssignmentTable
            assignments={filteredAssignments}
            studentsList={studentsList}
            expertsList={expertsList}
            getStatusLabel={getStatusLabel}
            localizeTime={localizeTime}
            onOpenWorkspace={onOpenWorkspace}
            onAssignExpert={handleAssignExpert}
            onRescheduleDeadline={handleRescheduleDeadline}
            onUpdatePriority={handleUpdatePriority}
          />
        </div>

        <ActivityTimeline activities={activities} localizeTime={localizeTime} />
      </div>
    </div>
  );
}
