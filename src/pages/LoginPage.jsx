import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { signIn, signUp, signInWithMagicLink } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'magic'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [magicSent, setMagicSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === 'magic') {
      const { error } = await signInWithMagicLink(email);
      if (error) setError(error.message);
      else setMagicSent(true);
    } else if (mode === 'signup') {
      const { error } = await signUp({ email, password });
      if (error) setError(error.message);
      else setMagicSent(true); // Supabase sends a confirmation email
    } else {
      const { error } = await signIn({ email, password });
      if (error) setError(error.message);
      else navigate('/');
    }

    setLoading(false);
  }

  return (
    <div className="lp-shell">
      <div className="lp-card">
        <div className="lp-logo">b</div>
        <div className="lp-title">BlueZinc</div>
        <div className="lp-sub">
          {mode === 'magic' ? 'Sign in with a magic link' : mode === 'signup' ? 'Create your account' : 'Sign in to your account'}
        </div>

        {magicSent ? (
          <div className="lp-notice">
            Check your email — a {mode === 'signup' ? 'confirmation' : 'sign-in'} link is on its way.
          </div>
        ) : (
          <form className="lp-form" onSubmit={handleSubmit}>
            <input
              className="ed-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
            {mode !== 'magic' && (
              <input
                className="ed-input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            )}
            {error && <div className="lp-error">{error}</div>}
            <button className="ed-btn lp-submit" data-variant="primary" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'magic' ? 'Send magic link' : mode === 'signup' ? 'Create account' : 'Sign in'}
            </button>
          </form>
        )}

        <div className="lp-links">
          {mode !== 'signin' && <button className="lp-link" onClick={() => { setMode('signin'); setError(null); setMagicSent(false); }}>Sign in with password</button>}
          {mode !== 'signup' && <button className="lp-link" onClick={() => { setMode('signup'); setError(null); setMagicSent(false); }}>Create account</button>}
          {mode !== 'magic' && <button className="lp-link" onClick={() => { setMode('magic'); setError(null); setMagicSent(false); }}>Use magic link</button>}
        </div>
      </div>
    </div>
  );
}
