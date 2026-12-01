import { useEffect, useState, type FormEvent } from 'react';
import { Alert, ErrorState, Spinner } from '../../components/ui';
import { useSettings } from '../../context/SettingsContext';
import { useAsync, useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SOCIAL = ['facebook', 'instagram', 'twitter', 'tiktok'];

export default function SettingsAdmin() {
  useTitle('Website settings — Admin');
  const { refresh } = useSettings();
  const { data, loading, error, reload } = useAsync(() => api.settings(), []);
  const [f, setF] = useState<Record<string, string>>({});
  const [hours, setHours] = useState<Record<string, string>>({});
  const [social, setSocial] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!data) return;
    setF({ businessName: data.businessName, tagline: data.tagline, description: data.description, phone: data.phone, email: data.email, whatsapp: data.whatsapp, location: data.location, mapEmbedUrl: data.mapEmbedUrl ?? '' });
    setHours(Object.fromEntries(DAYS.map((d) => [d, data.openingHours[d] ?? ''])));
    setSocial(Object.fromEntries(SOCIAL.map((s) => [s, data.socialLinks[s] ?? ''])));
  }, [data]);

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      await api.updateSettings({ ...f, openingHours: hours, socialLinks: social });
      setMsg({ kind: 'success', text: 'Settings saved. The public site now shows the new details.' }); refresh(); reload();
    } catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); } finally { setBusy(false); }
  }

  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? 'Could not load settings.'} onRetry={reload} />;
  const t = (id: string, label: string, hint?: string, area = false) => (
    <div className={area ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="label">{label}</label>
      {area ? <textarea id={id} rows={3} className="input" value={f[id] ?? ''} onChange={(e) => setF({ ...f, [id]: e.target.value })} />
        : <input id={id} className="input" value={f[id] ?? ''} onChange={(e) => setF({ ...f, [id]: e.target.value })} />}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-4xl">Website settings</h1>
      <form onSubmit={save} className="space-y-6">
        <section className="panel grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="text-2xl sm:col-span-2">Business</h2>
          {t('businessName', 'Business name')}{t('tagline', 'Tagline')}
          {t('description', 'Description', undefined, true)}
          {t('phone', 'Phone number', 'Enter the business phone number customers should use to contact you.')}{t('email', 'Email address')}
          {t('whatsapp', 'WhatsApp number', 'Digits only with country code, e.g. 254700000000')}{t('location', 'Location')}
          {t('mapEmbedUrl', 'Google Maps embed URL (optional)', 'Leave blank to hide the map. Only add this for a real, configured location.', true)}
        </section>
        <section className="panel p-5">
          <h2 className="text-2xl">Opening hours</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {DAYS.map((d) => (<div key={d}><label htmlFor={`h-${d}`} className="label">{d}</label><input id={`h-${d}`} className="input" placeholder="08:00 – 17:30 or Closed" value={hours[d] ?? ''} onChange={(e) => setHours({ ...hours, [d]: e.target.value })} /></div>))}
          </div>
        </section>
        <section className="panel p-5">
          <h2 className="text-2xl">Social media links</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SOCIAL.map((s) => (<div key={s}><label htmlFor={`s-${s}`} className="label capitalize">{s}</label><input id={`s-${s}`} type="url" className="input" placeholder="https://…" value={social[s] ?? ''} onChange={(e) => setSocial({ ...social, [s]: e.target.value })} /></div>))}
          </div>
        </section>
        {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
      </form>
      <PasswordForm />
    </div>
  );
}

function PasswordForm() {
  const [cur, setCur] = useState(''); const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try { await api.changePassword(cur, next); setMsg({ kind: 'success', text: 'Password updated.' }); setCur(''); setNext(''); }
    catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="panel max-w-xl space-y-4 p-5">
      <h2 className="text-2xl">Change admin password</h2>
      <p className="text-sm text-muted">Use a strong, unique password. We recommend at least 12 characters with upper and lower case letters, a number and a symbol.</p>
      <div><label htmlFor="cp" className="label">Current password</label><input id="cp" type="password" autoComplete="current-password" required className="input" value={cur} onChange={(e) => setCur(e.target.value)} /></div>
      <div><label htmlFor="np" className="label">New password</label><input id="np" type="password" autoComplete="new-password" required minLength={12} className="input" value={next} onChange={(e) => setNext(e.target.value)} /></div>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <button className="btn btn-ghost" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
    </form>
  );
}
