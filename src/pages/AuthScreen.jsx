import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { login, signup, signupManager, verifyManagerEmail, loginManager, authHint } = useAuth();
  const [topTab, setTopTab] = useState(authHint || 'signin');
  const [managerMode, setManagerMode] = useState('create'); // 'create' | 'signin'
  const [step, setStep] = useState('form'); // 'form' | 'thankyou' | 'verify' | 'pending'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');
  const [sentCode, setSentCode] = useState('');
  const [error, setError] = useState('');

  function resetForm() {
    setEmail(''); setPassword(''); setUsername(''); setCode(''); setError('');
  }
  function switchTopTab(tab) {
    setTopTab(tab); setManagerMode('create'); setStep('form'); resetForm();
  }

  function handleSignIn(e) {
    e.preventDefault();
    setError('');
    try { login(email, password); } catch (err) { setError(err.message); }
  }

  function handleSignup(e) {
    e.preventDefault();
    setError('');
    try {
      signup(email, password);
      setStep('thankyou');
    } catch (err) { setError(err.message); }
  }

  function handleManagerCreate(e) {
    e.preventDefault();
    setError('');
    try {
      const generatedCode = signupManager(username, email, password);
      setSentCode(generatedCode);
      setStep('verify');
    } catch (err) { setError(err.message); }
  }

  function handleVerify(e) {
    e.preventDefault();
    setError('');
    try {
      verifyManagerEmail(username, code);
      setStep('pending');
    } catch (err) { setError(err.message); }
  }

  function handleManagerSignIn(e) {
    e.preventDefault();
    setError('');
    try { loginManager(username, password); } catch (err) { setError(err.message); }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-logo">AB</div>
          <div className="brand-name">ART BOUTIQUE SRL</div>
        </div>

        <div className="auth-tabs">
          <button className={topTab === 'signin' ? 'auth-tab active' : 'auth-tab'} onClick={() => switchTopTab('signin')}>Sign In</button>
          <button className={topTab === 'signup' ? 'auth-tab active' : 'auth-tab'} onClick={() => switchTopTab('signup')}>Create Account</button>
          <button className={topTab === 'manager' ? 'auth-tab active' : 'auth-tab'} onClick={() => switchTopTab('manager')}>Manager Access</button>
        </div>

        {/* ---- Sign In (regular) ---- */}
        {topTab === 'signin' && (
          <form className="auth-form" onSubmit={handleSignIn}>
            <label className="form-field"><span>Email</span><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" /></label>
            <label className="form-field"><span>Password</span><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" /></label>
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="btn btn-primary auth-submit">Sign In</button>
            <p className="hint auth-footnote">Don't have an account? Use Create Account above.</p>
          </form>
        )}

        {/* ---- Create Account (regular) ---- */}
        {topTab === 'signup' && step === 'form' && (
          <form className="auth-form" onSubmit={handleSignup}>
            <label className="form-field"><span>Email</span><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" /></label>
            <label className="form-field"><span>Password</span><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" /></label>
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="btn btn-primary auth-submit">Create Account</button>
          </form>
        )}
        {topTab === 'signup' && step === 'thankyou' && (
          <div className="auth-status">
            <div className="auth-status-icon">✅</div>
            <p>Thank you — your account has been created.</p>
            <button className="btn btn-primary auth-submit" onClick={() => switchTopTab('signin')}>Go to Sign In</button>
          </div>
        )}

        {/* ---- Manager Access ---- */}
        {topTab === 'manager' && (
          <>
            <div className="auth-subtabs">
              <button className={managerMode === 'create' ? 'auth-subtab active' : 'auth-subtab'} onClick={() => { setManagerMode('create'); setStep('form'); resetForm(); }}>Create Account</button>
              <button className={managerMode === 'signin' ? 'auth-subtab active' : 'auth-subtab'} onClick={() => { setManagerMode('signin'); setStep('form'); resetForm(); }}>Sign In</button>
            </div>

            {managerMode === 'create' && step === 'form' && (
              <form className="auth-form" onSubmit={handleManagerCreate}>
                <label className="form-field"><span>Username</span><input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your name" /></label>
                <label className="form-field"><span>Email</span><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" /></label>
                <label className="form-field"><span>Password</span><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters, letters + numbers" /></label>
                {error && <p className="auth-error">{error}</p>}
                <button type="submit" className="btn btn-primary auth-submit">Create Manager Account</button>
              </form>
            )}
            {managerMode === 'create' && step === 'verify' && (
              <form className="auth-form" onSubmit={handleVerify}>
                <div className="auth-status-icon">📧</div>
                <p className="hint">
                  We'd normally email a verification code to {email}. Since this demo has no email
                  server, here it is directly: <strong className="mono-cell">{sentCode}</strong>
                </p>
                <label className="form-field"><span>Verification Code</span><input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" /></label>
                {error && <p className="auth-error">{error}</p>}
                <button type="submit" className="btn btn-primary auth-submit">Verify Email</button>
              </form>
            )}
            {managerMode === 'create' && step === 'pending' && (
              <div className="auth-status">
                <div className="auth-status-icon">⏳</div>
                <p>Email verified. Your manager account is now pending admin approval.</p>
                <p className="hint">Once an admin approves it, come back here and use Sign In.</p>
                <button className="btn btn-outline auth-submit" onClick={() => { setManagerMode('signin'); setStep('form'); resetForm(); }}>Go to Sign In</button>
              </div>
            )}

            {managerMode === 'signin' && (
              <form className="auth-form" onSubmit={handleManagerSignIn}>
                <label className="form-field"><span>Username</span><input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your username" /></label>
                <label className="form-field"><span>Password</span><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" /></label>
                {error && <p className="auth-error">{error}</p>}
                <button type="submit" className="btn btn-primary auth-submit">Sign In</button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
