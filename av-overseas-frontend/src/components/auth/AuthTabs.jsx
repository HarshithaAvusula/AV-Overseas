import React from 'react';

export default function AuthTabs({ activeMode, onChangeMode }) {
  return (
    <div className="auth-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === 'login'}
        className={`auth-tab ${activeMode === 'login' ? 'active' : ''}`}
        onClick={() => onChangeMode('login')}
      >
        Sign In
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeMode === 'register'}
        className={`auth-tab ${activeMode === 'register' ? 'active' : ''}`}
        onClick={() => onChangeMode('register')}
      >
        Create Account
      </button>
    </div>
  );
}
