import React, { useState } from 'react';
import PasswordInput from '../../components/auth/PasswordInput';

export default function LoginForm({
  email,
  setEmail,
  password,
  setPassword,
  errorMsg,
  setErrorMsg,
  loading,
  onSubmit,
  onSwitchToRegister,
  onForgotPassword
}) {
  const [localError, setLocalError] = useState('');

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setLocalError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    onSubmit(e);
  };

  const displayMsg = localError || errorMsg;
  const isSuccess = displayMsg && displayMsg.toLowerCase().includes('successful');

  return (
    <form onSubmit={handleFormSubmit}>
      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#101B35', marginBottom: '0.3rem' }}>
        Welcome Back!
      </h2>
      <p style={{ fontSize: '0.84rem', color: '#52607A', marginBottom: '1.15rem', lineHeight: 1.5 }}>
        Sign in to continue your academic mentorship journey, connect with experts, and manage your learning progress.
      </p>

      <div className="auth-field">
        <label className="auth-label">Email Address</label>
        <input
          type="email"
          className="auth-input"
          required
          value={email}
          disabled={loading}
          onChange={(e) => {
            setEmail(e.target.value);
            if (localError) setLocalError('');
            if (errorMsg) setErrorMsg('');
          }}
          placeholder="Enter your registered email address"
        />
      </div>

      <PasswordInput
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
        disabled={loading}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-0.35rem', marginBottom: '1rem' }}>
        <button type="button" className="auth-link-btn" onClick={onForgotPassword}>
          Forgot Password?
        </button>
      </div>

      {displayMsg && (
        <div className={`auth-alert ${isSuccess ? 'auth-alert-success' : 'auth-alert-error'}`}>
          {displayMsg}
        </div>
      )}

      <button type="submit" className="auth-submit" disabled={loading}>
        {loading ? 'Signing In...' : 'Sign In →'}
      </button>

      <div style={{ textAlign: 'center', marginTop: '1.15rem', fontSize: '0.84rem', color: '#52607A' }}>
        Don&apos;t have an account?{' '}
        <button type="button" className="auth-link-btn" onClick={onSwitchToRegister} disabled={loading}>
          Create an Account
        </button>
      </div>
    </form>
  );
}
