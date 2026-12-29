import React, { useCallback, useEffect, useRef, useState } from 'react';

export default function StudentSettings({ apiBase, headers, onNavigateProfile, showToast }) {
  const [prefs, setPrefs] = useState({
    timezone: 'Asia/Kolkata',
    preferredLanguage: 'en',
    emailAssignmentUpdates: true,
    emailExpertAssignment: true,
    emailMeetingReminders: true,
    emailMessageAlerts: true,
    emailDeadlineReminders: true,
    inAppAssignmentUpdates: true,
    inAppMessages: true,
    inAppMeetingReminders: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/student/settings`, { headers: headersRef.current() });
      if (res.ok) setPrefs(await res.json());
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${apiBase}/student/settings`, {
        method: 'PUT',
        headers: headersRef.current(),
        body: JSON.stringify(prefs)
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Preferences saved.', 'success');
      } else {
        if (toastRef.current) toastRef.current('Failed to save preferences.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-card" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>
        Loading preferences...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Settings</h1>
          <p className="admin-page-subtitle">Manage your account preferences and notifications.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          1. Regional Preferences
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.9rem', maxWidth: '640px' }}>
          <div>
            <label className="form-label">Timezone (IANA Identifier)</label>
            <select className="form-select" value={prefs.timezone} onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })}>
              <option value="Asia/Kolkata">Asia/Kolkata (UTC+05:30)</option>
              <option value="UTC">UTC (UTC+00:00)</option>
              <option value="America/New_York">America/New_York (EST/EDT)</option>
              <option value="Europe/London">Europe/London (GMT/BST)</option>
              <option value="Australia/Sydney">Australia/Sydney (AEST/AEDT)</option>
            </select>
          </div>
          <div>
            <label className="form-label">Preferred Language</label>
            <select className="form-select" value={prefs.preferredLanguage} onChange={(e) => setPrefs({ ...prefs, preferredLanguage: e.target.value })}>
              <option value="en">English</option>
            </select>
          </div>
        </div>
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          2. Email Notifications
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {[
            { key: 'emailAssignmentUpdates', label: 'Assignment Status Updates (when your assignment status changes)' },
            { key: 'emailExpertAssignment', label: 'Expert Assignment Notifications (when an expert is assigned to your request)' },
            { key: 'emailMeetingReminders', label: 'Meeting Reminders (reminders before scheduled sessions)' },
            { key: 'emailMessageAlerts', label: 'New Message Alerts (when your expert sends a message)' },
            { key: 'emailDeadlineReminders', label: 'Deadline Reminders (upcoming assignment deadlines)' }
          ].map((item) => (
            <label key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.86rem', color: '#1E293B', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          3. In-App Notifications
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {[
            { key: 'inAppAssignmentUpdates', label: 'Assignment updates' },
            { key: 'inAppMessages', label: 'New messages' },
            { key: 'inAppMeetingReminders', label: 'Meeting reminders' }
          ].map((item) => (
            <label key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.86rem', color: '#1E293B', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
            4. Account Security
          </h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#64748B' }}>
            Update your password or manage account security settings.
          </p>
        </div>
        {onNavigateProfile && (
          <button type="button" className="btn btn-secondary" onClick={onNavigateProfile}>
            Manage Password in Profile
          </button>
        )}
      </div>
    </div>
  );
}
