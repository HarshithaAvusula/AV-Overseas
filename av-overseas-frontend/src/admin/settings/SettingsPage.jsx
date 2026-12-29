import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchAdminSettings,
  updateAdminSettingsSection,
  fetchAdminSettingsAudit
} from '../services/adminApi';

const SECTIONS = [
  { id: 'preferences', label: 'Platform Preferences' },
  { id: 'notifications', label: 'Email & Notifications' },
  { id: 'assignments', label: 'Assignment Settings' },
  { id: 'meetings', label: 'Meeting Settings' },
  { id: 'security', label: 'Security & Access' },
  { id: 'audit', label: 'Settings Audit' }
];

export default function SettingsPage({ apiBase, headers, showToast }) {
  const [activeTab, setActiveTab] = useState('preferences');
  const [settings, setSettings] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, a] = await Promise.all([
        fetchAdminSettings(apiBase, () => headersRef.current()),
        fetchAdminSettingsAudit(apiBase, () => headersRef.current())
      ]);
      setSettings(s);
      setAuditLogs(a);
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load settings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveSection = async (section) => {
    if (!settings?.[section]) return;
    setSaving(true);
    try {
      const res = await updateAdminSettingsSection(apiBase, () => headersRef.current(), section, settings[section]);
      if (res.ok) {
        if (toastRef.current) toastRef.current(`Saved ${section} settings.`, 'success');
        const audit = await fetchAdminSettingsAudit(apiBase, () => headersRef.current());
        setAuditLogs(audit);
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to save settings.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const updateField = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...(prev?.[section] || {}),
        [field]: value
      }
    }));
  };

  if (loading && !settings) {
    return (
      <div className="admin-card" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>
        Loading platform preferences...
      </div>
    );
  }

  const prefs = settings?.preferences || {};
  const notif = settings?.notifications || {};
  const assign = settings?.assignments || {};
  const meet = settings?.meetings || {};
  const sec = settings?.security || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Platform Preferences</h1>
          <p className="admin-page-subtitle">Configure platform-wide behavior, notifications and administrative defaults.</p>
        </div>
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem', marginBottom: '1.15rem' }}>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`admin-drawer-tab ${activeTab === s.id ? 'active' : ''}`}
              onClick={() => setActiveTab(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {activeTab === 'preferences' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '640px' }}>
            <div>
              <label className="form-label">Platform Display Name</label>
              <input className="form-input" value={prefs.platformName || ''} onChange={(e) => updateField('preferences', 'platformName', e.target.value)} />
            </div>
            <div>
              <label className="form-label">Default Timezone (IANA Identifier)</label>
              <select className="form-select" value={prefs.timezone || 'Asia/Kolkata'} onChange={(e) => updateField('preferences', 'timezone', e.target.value)}>
                <option value="Asia/Kolkata">Asia/Kolkata (UTC+05:30)</option>
                <option value="UTC">UTC (UTC+00:00)</option>
                <option value="America/New_York">America/New_York (EST/EDT)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
                <option value="Australia/Sydney">Australia/Sydney (AEST)</option>
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div>
                <label className="form-label">Date Format</label>
                <select className="form-select" value={prefs.dateFormat || 'DD/MM/YYYY'} onChange={(e) => updateField('preferences', 'dateFormat', e.target.value)}>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                </select>
              </div>
              <div>
                <label className="form-label">Time Format</label>
                <select className="form-select" value={prefs.timeFormat || '24h'} onChange={(e) => updateField('preferences', 'timeFormat', e.target.value)}>
                  <option value="24h">24-hour</option>
                  <option value="12h">12-hour</option>
                </select>
              </div>
            </div>
            <div>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => handleSaveSection('preferences')}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxWidth: '640px' }}>
            {[
              { key: 'emailAlerts', label: 'Email Alerts (Send email notifications when assignment or meeting statuses change)' },
              { key: 'inAppNotifications', label: 'In-App Notifications (Show important platform activity and status updates)' },
              { key: 'assignmentSubmitted', label: 'Event: Assignment submitted' },
              { key: 'expertAssigned', label: 'Event: Expert assigned or reassigned' },
              { key: 'statusChanged', label: 'Event: Assignment status changed' },
              { key: 'deadlineChanged', label: 'Event: Deadline changed' },
              { key: 'meetingEvents', label: 'Event: Meeting scheduled, rescheduled or cancelled' },
              { key: 'newMessage', label: 'Event: New message received' },
              { key: 'expertAccountStatus', label: 'Event: Expert account activated or deactivated' }
            ].map((item) => (
              <label key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.86rem', color: '#1E293B', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(notif[item.key])}
                  onChange={(e) => updateField('notifications', item.key, e.target.checked)}
                />
                <span>{item.label}</span>
              </label>
            ))}
            <div style={{ marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => handleSaveSection('notifications')}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'assignments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '640px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div>
                <label className="form-label">Default Assignment Priority</label>
                <select className="form-select" value={assign.defaultPriority || 'MEDIUM'} onChange={(e) => updateField('assignments', 'defaultPriority', e.target.value)}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div>
                <label className="form-label">Deadline Reminder (Hours Before)</label>
                <input type="number" min="1" className="form-input" value={assign.deadlineReminderHours ?? 48} onChange={(e) => updateField('assignments', 'deadlineReminderHours', Number(e.target.value))} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.86rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(assign.allowReassignment)}
                onChange={(e) => updateField('assignments', 'allowReassignment', e.target.checked)}
              />
              <span>Allow Admin to reassign experts on active projects</span>
            </label>
            <div>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => handleSaveSection('assignments')}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'meetings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '640px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
              <div>
                <label className="form-label">Default Duration (Minutes)</label>
                <select className="form-select" value={meet.defaultDurationMinutes ?? 45} onChange={(e) => updateField('meetings', 'defaultDurationMinutes', Number(e.target.value))}>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
              <div>
                <label className="form-label">Reminder Interval (Minutes Before)</label>
                <input type="number" min="5" className="form-input" value={meet.reminderMinutesBefore ?? 30} onChange={(e) => updateField('meetings', 'reminderMinutesBefore', Number(e.target.value))} />
              </div>
            </div>
            <div>
              <label className="form-label">Supported Meeting Platforms</label>
              <input className="form-input" value={meet.supportedPlatforms || ''} onChange={(e) => updateField('meetings', 'supportedPlatforms', e.target.value)} />
            </div>
            <div>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => handleSaveSection('meetings')}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '640px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.85rem' }}>
              <div>
                <label className="form-label">Session Timeout (mins)</label>
                <input type="number" min="15" className="form-input" value={sec.sessionTimeoutMinutes ?? 120} onChange={(e) => updateField('security', 'sessionTimeoutMinutes', Number(e.target.value))} />
              </div>
              <div>
                <label className="form-label">Min Password Length</label>
                <input type="number" min="6" className="form-input" value={sec.minPasswordLength ?? 8} onChange={(e) => updateField('security', 'minPasswordLength', Number(e.target.value))} />
              </div>
              <div>
                <label className="form-label">Max Login Attempts</label>
                <input type="number" min="3" className="form-input" value={sec.maxLoginAttempts ?? 5} onChange={(e) => updateField('security', 'maxLoginAttempts', Number(e.target.value))} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.86rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(sec.auditLoggingEnabled)}
                onChange={(e) => updateField('security', 'auditLoggingEnabled', e.target.checked)}
              />
              <span>Enable comprehensive Admin audit logging</span>
            </label>
            <div>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => handleSaveSection('security')}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="table-container" style={{ width: '100%', display: 'block' }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Admin</th>
                  <th>Summary</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: '#64748B' }}>
                      No settings changes recorded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td><span className="badge badge-info">{log.section}</span></td>
                      <td style={{ fontSize: '0.82rem', fontWeight: 600 }}>{log.actor_email}</td>
                      <td style={{ fontSize: '0.82rem', color: '#334155' }}>{log.summary}</td>
                      <td style={{ fontSize: '0.78rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                        {log.created_at ? new Date(log.created_at).toLocaleString() : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
