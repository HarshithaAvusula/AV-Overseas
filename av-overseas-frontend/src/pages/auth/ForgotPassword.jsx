import React, { useState } from 'react';
import PasswordInput from '../../components/auth/PasswordInput';
import PasswordStrength from '../../components/auth/PasswordStrength';

export default function ForgotPassword({ apiBase, initialEmail = '', onBackToLogin, onResetSuccess }) {
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (res.ok) {
        setStep(2);
        setNotice('Reset code sent to your email address.');
      } else {
        setError(await res.text() || 'Unable to send reset code.');
      }
    } catch {
      setError('Network error while sending reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), newPassword })
      });
      if (res.ok) {
        onResetSuccess('Password reset successful! Please sign in with your new password.');
      } else {
        setError(await res.text() || 'Invalid or expired reset code.');
      }
    } catch {
      setError('Network error resetting password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#101B35', marginBottom: '0.3rem' }}>
        Reset Your Password
      </h2>
      <p style={{ fontSize: '0.84rem', color: '#52607A', marginBottom: '1.15rem', lineHeight: 1.5 }}>
        {step === 1
          ? 'Enter your registered email address and we will send you a 6-digit password reset code.'
          : 'Enter the 6-digit code sent to your email and choose a new secure password.'}
      </p>

      {step === 1 ? (
        <form onSubmit={handleSendResetOtp}>
          <div className="auth-field">
            <label className="auth-label">Email Address</label>
            <input
              type="email"
              className="auth-input"
              required
              value={email}
              disabled={loading}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email address"
            />
          </div>

          {error && <div className="auth-alert auth-alert-error">{error}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Sending Reset Code...' : 'Send Reset Code →'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword}>
          {notice && <div className="auth-alert auth-alert-success">{notice}</div>}

          <div className="auth-field">
            <label className="auth-label">6-Digit Reset Code</label>
            <input
              type="text"
              className="auth-input"
              required
              maxLength={6}
              value={otp}
              disabled={loading}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit code"
            />
          </div>

          <PasswordInput
            label="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Create a new password"
            disabled={loading}
          />
          <PasswordStrength password={newPassword} />

          {error && <div className="auth-alert auth-alert-error">{error}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Updating Password...' : 'Reset Password →'}
          </button>
        </form>
      )}

      <div style={{ textAlign: 'center', marginTop: '1.15rem' }}>
        <button type="button" className="auth-link-btn" onClick={onBackToLogin} disabled={loading}>
          ← Back to Sign In
        </button>
      </div>
    </div>
  );
}
