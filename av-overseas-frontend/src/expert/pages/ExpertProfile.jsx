import React, { useCallback, useEffect, useRef, useState } from 'react';

function getInitials(name) {
  if (!name) return 'E';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ExpertProfile({ apiBase, headers, showToast }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [showSystemDetails, setShowSystemDetails] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/expert/profile`, { headers: headersRef.current() });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setForm({
          name: data.name || '',
          phoneNumber: data.phoneNumber || '',
          qualifications: data.qualifications || '',
          yearsOfExperience: data.yearsOfExperience ?? '',
          specialization: data.specialization || '',
          bio: data.bio || '',
          availabilityStatus: data.availabilityStatus || 'AVAILABLE'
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
    setSavingProfile(true);
    try {
      const res = await fetch(`${apiBase}/expert/profile`, {
        method: 'PUT',
        headers: headersRef.current(),
        body: JSON.stringify({
          ...form,
          yearsOfExperience: form.yearsOfExperience !== '' ? Number(form.yearsOfExperience) : null
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        setEditing(false);
        if (toastRef.current) toastRef.current('Profile updated successfully.', 'success');
      } else {
        const err = await res.json().catch(() => ({}));
        if (toastRef.current) toastRef.current(err.error || 'Failed to update profile.', 'error');
      }
    } finally {
      setSavingProfile(false);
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
      const res = await fetch(`${apiBase}/expert/profile/password`, {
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
        Loading expert profile...
      </div>
    );
  }

  const comp = profile?.completeness || { percentage: 0, missingFields: [] };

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
              <span className="badge badge-info">EXPERT</span>
              <span className={`badge ${profile?.active ? 'badge-success' : 'badge-danger'}`}>
                {profile?.active ? 'ACTIVE' : 'INACTIVE'}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.2rem' }}>{profile?.email}</div>
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing(!editing)}>
          {editing ? 'Cancel Edit' : 'Edit Profile'}
        </button>
      </div>

      <div className="admin-card" style={{ padding: '1.25rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
          <strong style={{ fontSize: '0.88rem', color: '#101B35' }}>Profile Completeness</strong>
          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#315EDE' }}>{comp.percentage}%</span>
        </div>
        <div style={{ height: '8px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden', marginBottom: '0.5rem' }}>
          <div style={{ width: `${comp.percentage}%`, height: '100%', background: '#315EDE', transition: 'width 0.3s ease' }} />
        </div>
        {comp.missingFields && comp.missingFields.length > 0 && (
          <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
            Missing: {comp.missingFields.join(', ')}
          </div>
        )}
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>
          Personal & Professional Information
        </h3>
        {editing ? (
          <form onSubmit={handleSaveProfile} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.9rem' }}>
            <div>
              <label className="form-label">Full Name *</label>
              <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Qualifications</label>
              <input className="form-input" placeholder="e.g. Ph.D. Computer Science" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Years of Experience</label>
              <input type="number" min="0" className="form-input" value={form.yearsOfExperience} onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Specialization</label>
              <input className="form-input" placeholder="e.g. Java, Spring Boot, AI" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Availability</label>
              <select className="form-select" value={form.availabilityStatus} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}>
                <option value="AVAILABLE">Available</option>
                <option value="BUSY">Busy</option>
                <option value="UNAVAILABLE">Unavailable</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Professional Biography</label>
              <textarea className="form-textarea" rows="3" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem', fontSize: '0.86rem' }}>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Phone Number</div>
              <strong style={{ color: '#101B35' }}>{profile?.phoneNumber || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Qualifications</div>
              <strong style={{ color: '#101B35' }}>{profile?.qualifications || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Experience</div>
              <strong style={{ color: '#101B35' }}>{profile?.yearsOfExperience != null ? `${profile.yearsOfExperience} years` : 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Specialization</div>
              <strong style={{ color: '#101B35' }}>{profile?.specialization || 'Not provided'}</strong>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.8rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.2rem' }}>Availability</div>
              <strong style={{ color: '#315EDE' }}>{profile?.availabilityStatus || 'AVAILABLE'}</strong>
            </div>
            <div style={{ gridColumn: '1 / -1', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.85rem 1rem' }}>
              <div style={{ color: '#64748B', fontSize: '0.74rem', marginBottom: '0.25rem' }}>Professional Biography</div>
              <div style={{ color: '#334155', lineHeight: 1.5 }}>{profile?.bio || 'No biography added yet.'}</div>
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
              {savingPw ? 'Updating...' : 'Update Password'}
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
              <span style={{ color: '#64748B' }}>System UUID: </span>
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
