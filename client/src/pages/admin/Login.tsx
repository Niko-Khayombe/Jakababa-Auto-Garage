import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '../../components/ui';
import { LogoMark } from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { useTitle } from '../../hooks/useAsync';

export default function Login() {
  useTitle('Admin login — Jakababa Auto Garage');
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const from = (loc.state as { from?: string } | null)?.from || '/admin';
  if (user) return <Navigate to={from} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await login(email, password); nav(from, { replace: true }); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-5">
      <form onSubmit={submit} className="panel w-full max-w-sm p-8">
        <LogoMark className="h-12 w-12" />
        <h1 className="mt-4 text-4xl">Admin login</h1>
        <p className="mt-1 text-sm text-muted">Staff only. Sign in to manage the website.</p>
        <div className="mt-6 space-y-4">
          <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" required autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label htmlFor="password" className="label">Password</label><input id="password" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {error && <Alert kind="error">{error}</Alert>}
          <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="text-center text-sm text-muted">
            <Link to="/admin/forgot-password" className="underline">
              Forgot your password?
            </Link>
          </p>
        </div>
      </form>
    </main>
  );
}
