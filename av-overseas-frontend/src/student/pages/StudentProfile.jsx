import React, { useCallback, useEffect, useRef, useState } from 'react';

function getInitials(name) {
  if (!name) return 'S';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function StudentProfile({ apiBase, headers, showToast }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [showSystemDetails, setShowSystemDetails] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/student/profile`, { headers: headersRef.current() });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setForm({
          name: data.name || '',
          phoneNumber: data.phoneNumber || '',
          country: data.country || '',
          institution: data.institution || '',
          currentDegree: data.currentDegree || '',
          graduationYear: data.graduationYear || '',
          intendedDegree: data.intendedDegree || '',
          academicInterests: data.academicInterests || ''
        });
      }
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${apiBase}/student/profile`, {
        method: 'PUT',
        headers: headersRef.current(),
        body: JSON.stringify(form)
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        setEditing(false);
        if (toastRef.current) toastRef.current('Profile updated successfully.', 'success');
      } else {
        if (toastRef.current) toastRef.current('Failed to update profile.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      if (toastRef.current) toastRef.current('New passwords do not match.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch(`${apiBase}/student/profile/password`, {
        method: 'PUT',
        headers: headersRef.current(),
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword
        })
      });
      if (res.ok) {
        setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        if (toastRef.current) toastRef.current('Password updated successfully.', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to update password.', 'error');
      }
    } finally {
      setSavingPw(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="admin-card" style={{ padding: '2.5rem', textAlign: 'center', color: '#64748B' }}>
        Loading student profile...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-card" style={{ padding: '1.35rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="admin-avatar" style={{ width: '56px', height: '56px', fontSize: '1.15rem' }}>
            {getInitials(profile?.name)}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#101B35' }}>{profile?.name}</h1>
              <span className="badge badge-info">STUDENT</span>
              <span className={`badge ${profile?.active ? 'badge-success' : 'badge-danger'}`}>
                {profile?.active ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.2rem' }}>{profile?.email}</div>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing(!editing)}>
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>
          Personal & Academic Information
        </h3>
        {editing ? (
          <form onSubmit={handleSaveProfile} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
            <div>
              <label className="form-label">Full Name *</label>
              <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Country</label>
              <input className="form-input" placeholder="e.g. India" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Current Institution</label>
              <input className="form-input" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Current Degree / Program</label>
              <input className="form-input" placeholder="e.g. B.Tech Computer Science" value={form.currentDegree} onChange={(e) => setForm({ ...form, currentDegree: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Graduation Year</label>
              <input className="form-input" placeholder="e.g. 2026" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Intended Degree</label>
              <input className="form-input" placeholder="e.g. MS Computer Science" value={form.intendedDegree} onChange={(e) => setForm({ ...form, intendedDegree: e.target.value })} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Academic Interests</label>
              <textarea className="form-textarea" rows="2" placeholder="e.g. Distributed Systems, AI, Cloud Computing" value={form.academicInterests} onChange={(e) => setForm({ ...form, academicInterests: e.target.value })} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem', fontSize: '0.86rem' }}>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Phone Number</div>
              <strong>{profile?.phoneNumber || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Country</div>
              <strong>{profile?.country || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Current Institution</div>
              <strong>{profile?.institution || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Current Degree</div>
              <strong>{profile?.currentDegree || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Intended Degree</div>
              <strong>{profile?.intendedDegree || 'Not provided'}</strong>
            </div>
            <div style={{ gridColumn: '1 / -1', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.85rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.25rem' }}>Academic Interests</div>
              <div style={{ color: '#334155' }}>{profile?.academicInterests || 'Not specified yet.'}</div>
            </div>
          </div>
        )}
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>
          Account Security
        </h3>
        <form onSubmit={handleChangePassword} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
          <div>
            <label className="form-label">Current Password</label>
            <input type="password" className="form-input" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" required minLength={6} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
          </div>
          <div>
            <label className="form-label">Confirm New Password</label>
            <input type="password" className="form-input" required minLength={6} value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button type="submit" className="btn btn-primary" disabled={savingPw}>
              {savingPw ? 'Updating...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-card" style={{ padding: '1.15rem 1.5rem' }}>
        <button
          type="button"
          onClick={() => setShowSystemDetails(!showSystemDetails)}
          style={{ background: 'none', border: 'none', padding: 0, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontWeight: 700, fontSize: '0.92rem', color: '#101B35' }}
        >
          <span>Account Details (System Identity)</span>
          <span>{showSystemDetails ? '▲' : '▼'}</span>
        </button>
        {showSystemDetails && (
          <div style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.82rem' }}>
            <div>
              <span style={{ color: '#64748B' }}>System ID: </span>
              <code style={{ fontFamily: 'monospace', color: '#101B35' }}>{profile?.id}</code>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.76rem' }}
              onClick={() => {
                if (profile?.id && navigator.clipboard) {
                  navigator.clipboard.writeText(profile.id);
                  if (toastRef.current) toastRef.current('System ID copied to clipboard.', 'success');
                }
              }}
            >
              Copy ID
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
