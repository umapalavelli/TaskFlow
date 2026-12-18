import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setMessage('');
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to reset your password right now.');
    } finally {
      setBusy(false);
    }
  };

  return <AuthLayout><div className="auth-box">
    <span className="eyebrow">ACCOUNT RECOVERY</span>
    <h2>Set a new password</h2>
    <p className="muted">Choose a password with at least 8 characters.</p>
    {token
      ? <form className="auth-form" onSubmit={submit}>
        <label>New password<input type="password" name="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" minLength="8" maxLength="72" required autoComplete="new-password"/></label>
        {message && <p className="form-success" role="status">{message}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary full-button" disabled={busy}>{busy ? 'Please wait...' : 'Reset password'}</button>
      </form>
      : <p className="form-error" role="alert">This reset link is invalid or missing. Request a new one to continue.</p>}
    <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
  </div></AuthLayout>;
}
