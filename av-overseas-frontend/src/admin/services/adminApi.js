export async function fetchAdminSummary(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/dashboard/summary`, { headers: headers() });
  return res.ok ? res.json() : null;
}

export async function fetchAdminAnalytics(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/dashboard/analytics`, { headers: headers() });
  return res.ok ? res.json() : null;
}

export async function fetchAdminActivity(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/activity`, { headers: headers() });
  return res.ok ? res.json() : [];
}

export async function rescheduleAssignmentDeadline(apiBase, headers, assignmentId, isoDeadline) {
  return fetch(`${apiBase}/admin/assignments/${assignmentId}/deadline`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify({ deadline: isoDeadline })
  });
}

export async function updateAssignmentPriority(apiBase, headers, assignmentId, payload) {
  return fetch(`${apiBase}/admin/assignments/${assignmentId}/priority`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export function exportAssignmentsCsv(assignments, studentsList, expertsList) {
  const rows = [
    ['Assignment ID', 'Student', 'Subject', 'Topic', 'Expert', 'Status', 'Priority', 'Deadline']
  ];
  assignments.forEach((a) => {
    const studentName = studentsList.find((s) => s.id === a.studentId)?.name || 'Unknown';
    const expertName = a.expertId
      ? (expertsList.find((e) => e.id === a.expertId)?.name || 'Assigned')
      : 'Not yet assigned';
    rows.push([
      a.id?.slice(0, 8) || '',
      studentName,
      a.subject || '',
      (a.title || '').replace(/,/g, ' '),
      expertName,
      a.status || '',
      a.priority || 'MEDIUM',
      a.deadline || ''
    ]);
  });
  const csv = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `av-overseas-assignments-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function fetchAdminAssignments(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/assignments?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load assignments');
  return res.json();
}

export async function fetchAdminAssignmentDetail(apiBase, headers, assignmentId) {
  const res = await fetch(`${apiBase}/admin/assignments/${assignmentId}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load assignment details');
  return res.json();
}

export async function reassignAssignmentExpert(apiBase, headers, assignmentId, expertId) {
  return fetch(`${apiBase}/admin/assignments/${assignmentId}/expert`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify({ expertId: expertId || '' })
  });
}

export async function bulkAssignAssignments(apiBase, headers, assignmentIds, expertId) {
  return fetch(`${apiBase}/admin/assignments/bulk-assign`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ assignmentIds, expertId })
  });
}

export async function downloadAdminAssignmentsExport(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/assignments/export?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to export assignments');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `av-overseas-assignments-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function fetchAdminStudents(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/students?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load students');
  return res.json();
}

export async function fetchAdminStudentDetail(apiBase, headers, studentId) {
  const res = await fetch(`${apiBase}/admin/students/${studentId}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load student profile');
  return res.json();
}

export async function updateAdminStudent(apiBase, headers, studentId, payload) {
  return fetch(`${apiBase}/admin/students/${studentId}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function toggleAdminStudentStatus(apiBase, headers, studentId, active) {
  return fetch(`${apiBase}/admin/students/${studentId}/status`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ active })
  });
}

export async function downloadAdminStudentsExport(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/students/export?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to export students');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `av-overseas-students-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function fetchAdminExperts(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/experts?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load experts');
  return res.json();
}

export async function createAdminExpert(apiBase, headers, payload) {
  return fetch(`${apiBase}/admin/experts`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function fetchAdminExpertDetail(apiBase, headers, expertId) {
  const res = await fetch(`${apiBase}/admin/experts/${expertId}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load expert profile');
  return res.json();
}

export async function updateAdminExpert(apiBase, headers, expertId, payload) {
  return fetch(`${apiBase}/admin/experts/${expertId}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function toggleAdminExpertStatus(apiBase, headers, expertId, active) {
  return fetch(`${apiBase}/admin/experts/${expertId}/status`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ active })
  });
}

export async function downloadAdminExpertsExport(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/experts/export?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to export experts');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `av-overseas-experts-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function fetchAdminMeetings(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/meetings?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load meetings');
  return res.json();
}

export async function createAdminMeeting(apiBase, headers, payload) {
  return fetch(`${apiBase}/admin/meetings`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function rescheduleAdminMeeting(apiBase, headers, meetingId, isoScheduledAt) {
  return fetch(`${apiBase}/admin/meetings/${meetingId}/reschedule`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ scheduledAt: isoScheduledAt })
  });
}

export async function cancelAdminMeeting(apiBase, headers, meetingId, reason) {
  return fetch(`${apiBase}/admin/meetings/${meetingId}/cancel`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ reason })
  });
}

export async function updateAdminMeetingStatus(apiBase, headers, meetingId, payload) {
  return fetch(`${apiBase}/admin/meetings/${meetingId}/status`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function downloadAdminMeetingsExport(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/meetings/export`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to export meetings');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `av-overseas-meetings-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function fetchAdminConversations(apiBase, headers, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const res = await fetch(`${apiBase}/admin/conversations?${qs.toString()}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load conversations');
  return res.json();
}

export async function fetchAdminConversationDetail(apiBase, headers, assignmentId) {
  const res = await fetch(`${apiBase}/admin/conversations/${assignmentId}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load conversation');
  return res.json();
}

export async function sendAdminConversationMessage(apiBase, headers, assignmentId, messageText) {
  return fetch(`${apiBase}/admin/conversations/${assignmentId}/messages`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ messageText })
  });
}

export async function flagAdminConversation(apiBase, headers, assignmentId, flagged) {
  return fetch(`${apiBase}/admin/conversations/${assignmentId}/flag`, {
    method: 'PATCH',
    headers: headers(),
    body: JSON.stringify({ flagged })
  });
}

export async function fetchAdminDbHealth(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/database/health`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load database health');
  return res.json();
}

export async function fetchAdminDbTables(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/database/tables`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load database tables');
  return res.json();
}

export async function fetchAdminDbTableSchema(apiBase, headers, tableName) {
  const res = await fetch(`${apiBase}/admin/database/tables/${tableName}/schema`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load table schema');
  return res.json();
}

export async function fetchAdminDbTableRecords(apiBase, headers, tableName, page = 0, size = 20) {
  const res = await fetch(`${apiBase}/admin/database/tables/${tableName}/records?page=${page}&size=${size}`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load table records');
  return res.json();
}

export async function executeAdminDbQuery(apiBase, headers, sql) {
  const res = await fetch(`${apiBase}/admin/database/query`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ sql })
  });
  return res;
}

export async function fetchAdminSettings(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/settings`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load settings');
  return res.json();
}

export async function updateAdminSettingsSection(apiBase, headers, section, payload) {
  return fetch(`${apiBase}/admin/settings/${section}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify(payload)
  });
}

export async function fetchAdminSettingsAudit(apiBase, headers) {
  const res = await fetch(`${apiBase}/admin/settings/audit`, { headers: headers() });
  if (!res.ok) throw new Error('Failed to load settings audit');
  return res.json();
}
