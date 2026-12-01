import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui';
import { LogoMark } from '../../components/Logo';
import { useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';

export default function ForgotPassword() {
  useTitle('Reset password — Jakababa Auto Garage');

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function requestCode(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const result = await api.requestPasswordOtp(email.trim());
      setMessage(result.message);
      setCodeSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/.test(newPassword)) {
      setError('Use at least 12 characters, including uppercase, lowercase, a number and a symbol.');
      return;
    }

    setBusy(true);

    try {
      const result = await api.resetPassword(email.trim(), otp, newPassword);
      setMessage(result.message);
      setCompleted(true);
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-5">
      <section className="panel w-full max-w-sm p-8">
        <LogoMark className="h-12 w-12" />

        {completed ? (
          <>
            <h1 className="mt-4 text-3xl">Password reset</h1>
            <p className="mt-2 text-sm text-muted">
              Your administrator password has been changed successfully.
            </p>
            <div className="mt-6">
              <Alert kind="success">{message}</Alert>
            </div>
            <Link to="/admin/login" className="btn btn-primary mt-6 block w-full text-center">
              Return to login
            </Link>
          </>
        ) : !codeSent ? (
          <>
            <h1 className="mt-4 text-3xl">Forgot password?</h1>
            <p className="mt-2 text-sm text-muted">
              Enter your administrator login email. If the account is eligible,
              a six-digit verification code will be sent to the configured
              recovery inbox: <strong>nikoedu24@gmail.com</strong>.
            </p>

            <form onSubmit={requestCode} className="mt-6 space-y-4">
              <div>
                <label htmlFor="recovery-email" className="label">
                  Administrator login email
                </label>
                <input
                  id="recovery-email"
                  type="email"
                  required
                  autoComplete="username"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {error && <Alert kind="error">{error}</Alert>}

              <button className="btn btn-primary w-full" disabled={busy}>
                {busy ? 'Requesting code…' : 'Send verification code'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-3xl">Enter verification code</h1>
            <p className="mt-2 text-sm text-muted">
              Enter the six-digit code sent to the configured recovery inbox,
              then choose a new password for <strong>{email}</strong>.
              The code expires after 10 minutes.
            </p>

            {message && (
              <div className="mt-4">
                <Alert kind="success">{message}</Alert>
              </div>
            )}

            <form onSubmit={resetPassword} className="mt-6 space-y-4">
              <div>
                <label htmlFor="otp" className="label">
                  Six-digit verification code
                </label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  className="input"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>

              <div>
                <label htmlFor="new-password" className="label">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  className="input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="label">
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  className="input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <p className="text-xs text-muted">
                Use at least 12 characters with uppercase and lowercase letters,
                a number and a symbol.
              </p>

              {error && <Alert kind="error">{error}</Alert>}

              <button className="btn btn-primary w-full" disabled={busy || otp.length !== 6}>
                {busy ? 'Resetting password…' : 'Reset password'}
              </button>
            </form>

            <button
              type="button"
              className="mt-4 text-sm text-muted underline"
              onClick={() => {
                setCodeSent(false);
                setOtp('');
                setNewPassword('');
                setConfirmPassword('');
                setMessage(null);
                setError(null);
              }}
            >
              Use a different email address
            </button>
          </>
        )}

        {!completed && (
          <p className="mt-6 text-center text-sm text-muted">
            <Link to="/admin/login" className="underline">
              Back to admin login
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
