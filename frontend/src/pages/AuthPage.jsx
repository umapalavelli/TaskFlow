import { useState } from 'react';
import { Navigate, useNavigate, Link, useLocation } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { user, authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  if (user) return <Navigate to="/" replace />;
  const change = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const submit = async e => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, form);
      authenticate(data); navigate(location.state?.from || '/', { replace: true });
    } catch (err) { setError(err.response?.data?.message || 'Unable to connect. Check that the API is running.'); }
    finally { setBusy(false); }
  };
  return <AuthLayout><div className="auth-box">
    <span className="eyebrow">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</span>
    <h2>{isRegister ? 'Create your account' : 'Sign in to TaskFlow'}</h2>
    <p className="muted">{isRegister ? 'Set up your workspace in a few seconds.' : 'Your next accomplishment is one sign-in away.'}</p>
    <form className="auth-form" onSubmit={submit}>
      {isRegister && <label>Full name<input name="name" value={form.name} onChange={change} placeholder="Your name" required minLength="2"/></label>}
      <label>Email address<input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required/></label>
      <div className="auth-field">
        <div className="password-label-row">
          <label htmlFor="auth-password">Password</label>
          {!isRegister && <Link className="forgot-password-link" to="/forgot-password">Forgot password?</Link>}
        </div>
        <input id="auth-password" type="password" name="password" value={form.password} onChange={change} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} required minLength={isRegister ? 8 : 1}/>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button className="button button-primary full-button" disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'} </button>
    </form>
    <p className="auth-switch">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
  </div></AuthLayout>;
}
