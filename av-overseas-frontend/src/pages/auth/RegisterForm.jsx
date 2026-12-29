import React, { useState } from 'react';
import PasswordInput from '../../components/auth/PasswordInput';
import PasswordStrength from '../../components/auth/PasswordStrength';

export default function RegisterForm({
  apiBase,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  errorMsg,
  setErrorMsg,
  loading,
  onSubmit,
  onSwitchToLogin
}) {
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const [otpNotice, setOtpNotice] = useState('');

  const handleSendOtp = async () => {
    setLocalError('');
    setOtpNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Enter a valid email address first to receive a verification code.');
      return;
    }
    setOtpBusy(true);
    try {
      const res = await fetch(`${apiBase}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (res.ok) {
        setOtpSent(true);
        setOtpNotice('Verification OTP sent to your email.');
      } else {
        setLocalError(await res.text() || 'Unable to send verification code.');
      }
    } catch {
      setLocalError('Network error sending verification code.');
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setLocalError('');
    setOtpBusy(true);
    try {
      const res = await fetch(`${apiBase}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otpCode.trim() })
      });
      if (res.ok) {
        setOtpVerified(true);
        setOtpNotice('Email verified successfully.');
      } else {
        setLocalError(await res.text() || 'Invalid verification code.');
      }
    } catch {
      setLocalError('Network error verifying OTP.');
    } finally {
      setOtpBusy(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (name.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    if (!consent) {
      setLocalError('Please agree to the Terms & Conditions and Privacy Policy.');
      return;
    }
    onSubmit(e);
  };

  const displayMsg = localError || errorMsg;

  return (
    <form onSubmit={handleFormSubmit}>
      <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#315EFB', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>
        New to AV Overseas?
      </div>
      <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#101B35', marginBottom: '0.2rem' }}>
        Start Your Journey With Expert Guidance.
      </h2>
      <p style={{ fontSize: '0.78rem', color: '#52607A', marginBottom: '0.75rem', lineHeight: 1.4 }}>
        Create your student account and unlock personalised academic support, expert mentorship, and international education guidance.
      </p>

      <div className="auth-field">
        <label className="auth-label">Full Name</label>
        <input
          type="text"
          className="auth-input"
          required
          value={name}
          disabled={loading}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
        />
      </div>

      <div className="auth-field">
        <label className="auth-label">Email Address</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="email"
            className="auth-input"
            required
            value={email}
            disabled={loading || otpVerified}
            onChange={(e) => {
              setEmail(e.target.value);
              setOtpSent(false);
              setOtpVerified(false);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Enter your email address"
          />
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={otpBusy || loading || otpVerified}
            style={{
              padding: '0 0.85rem',
              borderRadius: '10px',
              border: '1.5px solid #CBD5E1',
              background: otpVerified ? '#ECFDF5' : '#F8FAFC',
              color: otpVerified ? '#047857' : '#101B35',
              fontWeight: 700,
              fontSize: '0.76rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {otpVerified ? '✓ Verified' : otpBusy ? 'Sending...' : otpSent ? 'Resend OTP' : 'Verify OTP'}
          </button>
        </div>
      </div>

      {otpSent && !otpVerified && (
        <div className="auth-field" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            type="text"
            className="auth-input"
            placeholder="Enter 6-digit OTP"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            maxLength={6}
          />
          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={otpBusy || !otpCode.trim()}
            style={{
              padding: '0.68rem 0.9rem',
              borderRadius: '10px',
              border: 'none',
              background: '#101B35',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.78rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            Confirm OTP
          </button>
        </div>
      )}

      {otpNotice && !localError && (
        <div className="auth-alert auth-alert-success" style={{ padding: '0.45rem 0.75rem', fontSize: '0.78rem' }}>
          {otpNotice}
        </div>
      )}

      <PasswordInput
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Create a secure password"
        disabled={loading}
      />

      <PasswordStrength password={password} />

      <PasswordInput
        label="Confirm Password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Re-enter your password"
        disabled={loading}
      />

      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.78rem', color: '#52607A', marginBottom: '0.9rem', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          style={{ marginTop: '0.18rem' }}
        />
        <span>I agree to the Terms &amp; Conditions and Privacy Policy.</span>
      </label>

      {displayMsg && (
        <div className="auth-alert auth-alert-error">{displayMsg}</div>
      )}

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Creating Student Account...' : 'Create Student Account →'}
      </button>

      <div style={{ textAlign: 'center', marginTop: '0.95rem', fontSize: '0.84rem', color: '#52607A' }}>
        Already have an account?{' '}
        <button type="button" className="auth-link-btn" onClick={onSwitchToLogin} disabled={loading}>
          Sign In
        </button>
      </div>
    </form>
  );
}
