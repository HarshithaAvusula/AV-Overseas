import React, { useCallback, useEffect, useRef, useState } from 'react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function ExpertAvailability({ apiBase, headers, showToast }) {
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [weekly, setWeekly] = useState({});
  const [preferences, setPreferences] = useState({
    defaultDurationMinutes: 45,
    minNoticeHours: 4,
    bufferMinutes: 15,
    maxPerDay: 5,
    bookingHorizonDays: 14
  });
  const [exceptions, setExceptions] = useState([]);
  const [newExDate, setNewExDate] = useState('');
  const [newExReason, setNewExReason] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadAvailability = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/expert/availability`, { headers: headersRef.current() });
      if (res.ok) {
        const data = await res.json();
        setTimezone(data.timezone || 'Asia/Kolkata');
        setWeekly(data.weekly || {});
        if (data.preferences) setPreferences(data.preferences);
        setExceptions(data.exceptions || []);
      }
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadAvailability();
  }, [loadAvailability]);

  const toggleDay = (day) => {
    setWeekly((prev) => {
      const cur = prev[day] || { enabled: false, slots: [] };
      const nextEnabled = !cur.enabled;
      return {
        ...prev,
        [day]: {
          enabled: nextEnabled,
          slots: nextEnabled && (!cur.slots || cur.slots.length === 0) ? [{ start: '10:00', end: '16:00' }] : cur.slots || []
        }
      };
    });
  };

  const addSlot = (day) => {
    setWeekly((prev) => {
      const cur = prev[day] || { enabled: true, slots: [] };
      return {
        ...prev,
        [day]: {
          ...cur,
          enabled: true,
          slots: [...(cur.slots || []), { start: '14:00', end: '17:00' }]
        }
      };
    });
  };

  const updateSlot = (day, idx, field, val) => {
    setWeekly((prev) => {
      const cur = prev[day] || { enabled: true, slots: [] };
      const nextSlots = (cur.slots || []).map((s, i) => (i === idx ? { ...s, [field]: val } : s));
      return { ...prev, [day]: { ...cur, slots: nextSlots } };
    });
  };

  const removeSlot = (day, idx) => {
    setWeekly((prev) => {
      const cur = prev[day] || { enabled: true, slots: [] };
      const nextSlots = (cur.slots || []).filter((_, i) => i !== idx);
      return { ...prev, [day]: { ...cur, slots: nextSlots } };
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${apiBase}/expert/availability`, {
        method: 'PUT',
        headers: headersRef.current(),
        body: JSON.stringify({ timezone, weekly, preferences })
      });
      if (res.ok) {
        if (toastRef.current) toastRef.current('Availability calendar saved.', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to save availability.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddException = async (e) => {
    e.preventDefault();
    if (!newExDate) return;
    const res = await fetch(`${apiBase}/expert/availability/exceptions`, {
      method: 'POST',
      headers: headersRef.current(),
      body: JSON.stringify({ exceptionDate: newExDate, reason: newExReason || 'Unavailable' })
    });
    if (res.ok) {
      setNewExDate('');
      setNewExReason('');
      if (toastRef.current) toastRef.current('Date override added.', 'success');
      loadAvailability();
    }
  };

  const handleDeleteException = async (id) => {
    const res = await fetch(`${apiBase}/expert/availability/exceptions/${id}`, {
      method: 'DELETE',
      headers: headersRef.current()
    });
    if (res.ok) {
      loadAvailability();
    }
  };

  if (loading) {
    return (
      <div className="admin-card" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>
        Loading availability calendar...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Configure Availability Calendar</h1>
          <p className="admin-page-subtitle">
            Set recurring working hours and manage dates when you cannot accept meetings.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Availability'}
        </button>
      </div>

      <div className="admin-card">
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Timezone (IANA Identifier)
        </h3>
        <select className="form-select" style={{ maxWidth: '320px' }} value={timezone} onChange={(e) => setTimezone(e.target.value)}>
          <option value="Asia/Kolkata">Asia/Kolkata (IST · UTC+05:30)</option>
          <option value="UTC">UTC (UTC+00:00)</option>
          <option value="America/New_York">America/New_York (EST/EDT)</option>
          <option value="Europe/London">Europe/London (GMT/BST)</option>
          <option value="Australia/Sydney">Australia/Sydney (AEST/AEDT)</option>
        </select>
      </div>

      <div className="admin-card">
        <h3 style={{ margin: '0 0 0.9rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Weekly Availability & Breaks
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {DAYS.map((day) => {
            const cfg = weekly[day] || { enabled: false, slots: [] };
            return (
              <div key={day} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', padding: '0.75rem 0.9rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', minWidth: '140px', fontWeight: 700, fontSize: '0.88rem', color: '#101B35', cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(cfg.enabled)} onChange={() => toggleDay(day)} />
                  <span>{day}</span>
                </label>

                {!cfg.enabled ? (
                  <span style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 600 }}>Unavailable</span>
                ) : (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {(cfg.slots || []).map((slot, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <input type="time" className="form-input" style={{ width: 'auto' }} value={slot.start} onChange={(e) => updateSlot(day, idx, 'start', e.target.value)} />
                        <span style={{ color: '#64748B' }}>–</span>
                        <input type="time" className="form-input" style={{ width: 'auto' }} value={slot.end} onChange={(e) => updateSlot(day, idx, 'end', e.target.value)} />
                        {cfg.slots.length > 1 && (
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.74rem', color: '#DC2626' }} onClick={() => removeSlot(day, idx)}>
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    <div>
                      <button type="button" className="btn btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem' }} onClick={() => addSlot(day)}>
                        + Add Time Slot
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="admin-card">
        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Meeting Preferences
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
          <div>
            <label className="form-label">Default Duration (min)</label>
            <select className="form-select" value={preferences.defaultDurationMinutes} onChange={(e) => setPreferences({ ...preferences, defaultDurationMinutes: Number(e.target.value) })}>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>60 minutes</option>
            </select>
          </div>
          <div>
            <label className="form-label">Min Advance Notice (hrs)</label>
            <input type="number" min="1" className="form-input" value={preferences.minNoticeHours} onChange={(e) => setPreferences({ ...preferences, minNoticeHours: Number(e.target.value) })} />
          </div>
          <div>
            <label className="form-label">Buffer Between Meetings (min)</label>
            <input type="number" min="0" className="form-input" value={preferences.bufferMinutes} onChange={(e) => setPreferences({ ...preferences, bufferMinutes: Number(e.target.value) })} />
          </div>
          <div>
            <label className="form-label">Max Meetings / Day</label>
            <input type="number" min="1" className="form-input" value={preferences.maxPerDay} onChange={(e) => setPreferences({ ...preferences, maxPerDay: Number(e.target.value) })} />
          </div>
          <div>
            <label className="form-label">Booking Horizon (days)</label>
            <input type="number" min="1" className="form-input" value={preferences.bookingHorizonDays} onChange={(e) => setPreferences({ ...preferences, bookingHorizonDays: Number(e.target.value) })} />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: '#101B35' }}>
          Date Overrides (Holidays & Leave)
        </h3>
        <form onSubmit={handleAddException} style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
          <input type="date" className="form-input" style={{ width: 'auto' }} required value={newExDate} onChange={(e) => setNewExDate(e.target.value)} />
          <input type="text" className="form-input" style={{ flex: 1, minWidth: '200px' }} placeholder="Reason (e.g. Conference / Leave)" value={newExReason} onChange={(e) => setNewExReason(e.target.value)} />
          <button type="submit" className="btn btn-secondary">+ Add Unavailable Date</button>
        </form>
        {exceptions.length === 0 ? (
          <p style={{ color: '#64748B', fontSize: '0.84rem', margin: 0 }}>No date overrides configured.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {exceptions.map((ex) => (
              <div key={ex.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.85rem', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', fontSize: '0.82rem' }}>
                <span><strong>{ex.exception_date}</strong> — {ex.reason || 'Unavailable'}</span>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.22rem 0.55rem', fontSize: '0.74rem', color: '#DC2626' }} onClick={() => handleDeleteException(ex.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
