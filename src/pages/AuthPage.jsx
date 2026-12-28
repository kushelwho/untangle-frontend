import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Field, { FormError, SubmitButton } from '../components/Field';
import { LogoMark } from '../components/Icon';
import Threads from '../components/Threads';

export default function AuthPage() {
  const { state } = useLocation();
  const [mode, setMode] = useState(state?.mode === 'signup' ? 'signup' : 'login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const signingUp = mode === 'signup';

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function switchMode() {
    setMode(signingUp ? 'login' : 'signup');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { name, email, password } = form;
      const res = signingUp
        ? await auth.signup({ name, email, password })
        : await auth.login({ email, password });
      login(res);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-main">
        <span className="logo"><LogoMark />untangle</span>
        <div className="auth-form">
          <h1>{signingUp ? 'Create your account' : 'Log in'}</h1>

          <form className="form" onSubmit={handleSubmit}>
            {signingUp && (
              <Field label="Name">
                {(id) => <input id={id} className="input" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />}
              </Field>
            )}
            <Field label="Email">
              {(id) => (
                <input id={id} className="input" type="email" name="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              )}
            </Field>
            <Field label="Password" hint={signingUp && 'At least 6 characters.'}>
              {(id) => (
                <input
                  id={id} className="input" type="password" name="password"
                  autoComplete={signingUp ? 'new-password' : 'current-password'}
                  minLength={signingUp ? 6 : undefined}
                  value={form.password} onChange={handleChange} required
                />
              )}
            </Field>
            <FormError>{error}</FormError>
            <SubmitButton busy={loading} busyLabel={signingUp ? 'Creating account…' : 'Logging in…'}>
              {signingUp ? 'Create account' : 'Log in'}
            </SubmitButton>
          </form>

          <p className="auth-switch">
            {signingUp ? 'Already have an account?' : 'New here?'}{' '}
            <button type="button" onClick={switchMode}>{signingUp ? 'Log in' : 'Create an account'}</button>
          </p>

          <div className="auth-demo">
            <Link className="btn btn-outline btn-block" to="/demo">Try the demo</Link>
            <p className="field-hint">Opens a sample group. No account needed.</p>
          </div>
        </div>
      </div>

      <div className="auth-story">
        <h2>Everyone paid for something. Here’s who pays whom.</h2>
        <p>Add what each person spent. Untangle nets it all out and leaves you with a short list of payments.</p>
        <Threads />
      </div>
    </main>
  );
}
