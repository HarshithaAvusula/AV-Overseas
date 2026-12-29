import React from 'react';

export default function PasswordStrength({ password }) {
  if (!password) return null;

  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Weak', color: '#E11D48' },
    { label: 'Fair', color: '#D97706' },
    { label: 'Good', color: '#315EFB' },
    { label: 'Strong', color: '#059669' }
  ];
  const idx = Math.max(0, Math.min(3, score - 1));
  const active = levels[idx];

  return (
    <div style={{ marginTop: '-0.45rem', marginBottom: '0.85rem' }}>
      <div className="auth-strength-bars">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="auth-strength-seg"
            style={{ backgroundColor: i <= idx ? active.color : '#E2E8F0' }}
          />
        ))}
      </div>
      <div style={{ fontSize: '0.73rem', fontWeight: 700, color: active.color, marginTop: '0.25rem' }}>
        Password strength: {active.label}
      </div>
    </div>
  );
}
