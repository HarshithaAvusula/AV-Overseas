import React, { useState } from 'react';
import '../../styles/auth.css';
import AuthBranding from '../../components/auth/AuthBranding';
import AuthTabs from '../../components/auth/AuthTabs';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import ForgotPassword from './ForgotPassword';

export default function AuthPage({
  apiBase,
  isRegistering,
  setIsRegistering,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  errorMsg,
  setErrorMsg,
  authLoading,
  onLogin,
  onRegister
}) {
  const [showForgot, setShowForgot] = useState(false);

  const activeMode = isRegistering ? 'register' : 'login';

  const handleModeChange = (mode) => {
    setShowForgot(false);
    setErrorMsg('');
    setIsRegistering(mode === 'register');
  };

  return (
    <div className="auth-split">
      <AuthBranding />

      <div className="auth-form-pane">
        <div className="auth-card">
          <div className="auth-header-logo">
            <div className="auth-brand-mark" style={{ width: 32, height: 32, fontSize: '0.8rem', color: '#fff' }}>
              AV
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', color: '#101B35' }}>
              AV OVERSEAS
            </span>
          </div>
          <div className="auth-tagline">Your Global Academic Journey Starts Here.</div>

          {!showForgot && (
            <AuthTabs activeMode={activeMode} onChangeMode={handleModeChange} />
          )}

          {showForgot ? (
            <ForgotPassword
              apiBase={apiBase}
              initialEmail={email}
              onBackToLogin={() => {
                setShowForgot(false);
                setErrorMsg('');
              }}
              onResetSuccess={(msg) => {
                setShowForgot(false);
                setIsRegistering(false);
                setErrorMsg(msg);
              }}
            />
          ) : isRegistering ? (
            <RegisterForm
              apiBase={apiBase}
              name={name}
              setName={setName}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              errorMsg={errorMsg}
              setErrorMsg={setErrorMsg}
              loading={authLoading}
              onSubmit={onRegister}
              onSwitchToLogin={() => handleModeChange('login')}
            />
          ) : (
            <LoginForm
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              errorMsg={errorMsg}
              setErrorMsg={setErrorMsg}
              loading={authLoading}
              onSubmit={onLogin}
              onSwitchToRegister={() => handleModeChange('register')}
              onForgotPassword={() => {
                setErrorMsg('');
                setShowForgot(true);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
