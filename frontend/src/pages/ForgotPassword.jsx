import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setMessage('');
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to request a password reset right now.');
    } finally {
      setBusy(false);
    }
  };

  return <AuthLayout><div className="auth-box">
    <span className="eyebrow">ACCOUNT RECOVERY</span>
    <h2>Forgot your password?</h2>
    <p className="muted">Enter the email address associated with your account.</p>
    <form className="auth-form" onSubmit={submit}>
      <label>Email address<input type="email" name="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required autoComplete="email"/></label>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary full-button" disabled={busy}>{busy ? 'Please wait...' : 'Send reset link'}</button>
    </form>
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </div></AuthLayout>;
}
