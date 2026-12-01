import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Alert } from '../components/ui';
import { useSettings } from '../context/SettingsContext';
import { useTitle } from '../hooks/useAsync';
import { ApiError, api } from '../services/api';

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(100),
  email: z.email('Enter a valid email address').max(254),
  phone: z.string().trim().refine((v) => v === '' || /^\+?[0-9 ()-]{9,20}$/.test(v), 'Enter a valid phone number'),
  subject: z.string().trim().min(3, 'Enter a subject').max(150),
  message: z.string().trim().min(10, 'Write at least 10 characters').max(3000),
  website: z.string().max(0),
});
type V = z.infer<typeof schema>;

export default function Contact() {
  useTitle('Contact — Jakababa Auto Garage');
  const { settings: s } = useSettings();
  const [ok, setOk] = useState<string | null>(null);
  const [fail, setFail] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<V>({
    resolver: zodResolver(schema), defaultValues: { name: '', email: '', phone: '', subject: '', message: '', website: '' },
  });

  async function onSubmit(v: V) {
    setOk(null); setFail(null);
    try {
      const body: Record<string, unknown> = { ...v };
      if (!body.phone) delete body.phone;
      if (!body.website) delete body.website;
      const res = await api.createEnquiry(body);
      setOk(res.message); reset();
    } catch (e) {
      setFail(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }
  const a = (k: keyof V) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined });
  const E = ({ k }: { k: keyof V }) => (errors[k] ? <p id={`${k}-err`} className="field-error">{errors[k]?.message}</p> : null);
  const wa = s.whatsapp ? `https://wa.me/${s.whatsapp}?text=${encodeURIComponent('Hello, I would like to ask about a service.')}` : null;

  return (
    <section className="section">
      <div className="container-x grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <h1 className="text-5xl sm:text-6xl">Contact us</h1>
          <p className="prose-muted mt-3">Have a question or need help with your vehicle? Send us a message using the form below.</p>
          <ul className="mt-8 space-y-4 text-sm">
            {s.location && <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-accent" aria-hidden />{s.location}</li>}
            {s.phone && <li className="flex gap-3"><Phone className="h-5 w-5 shrink-0 text-accent" aria-hidden /><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hover:text-accent">{s.phone}</a></li>}
            {s.email && <li className="flex gap-3"><Mail className="h-5 w-5 shrink-0 text-accent" aria-hidden /><a href={`mailto:${s.email}`} className="hover:text-accent">{s.email}</a></li>}
            {Object.entries(s.openingHours).length > 0 && (
              <li className="flex gap-3">
                <Clock className="h-5 w-5 shrink-0 text-accent" aria-hidden />
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted">
                  {Object.entries(s.openingHours).map(([d, h]) => (<div key={d} className="contents"><dt>{d}</dt><dd className="text-fg">{h}</dd></div>))}
                </dl>
              </li>
            )}
          </ul>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-6"><MessageCircle className="h-4 w-4" aria-hidden /> Chat on WhatsApp</a>}
          {s.mapEmbedUrl && (
            <iframe title="Map showing the garage location" src={s.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="mt-6 h-64 w-full rounded-lg border border-line" />
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="panel grid gap-5 p-6 sm:p-8 lg:col-span-3">
          <div><label htmlFor="name" className="label">Name</label><input id="name" className="input" autoComplete="name" {...a('name')} {...register('name')} /><E k="name" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" className="input" autoComplete="email" {...a('email')} {...register('email')} /><E k="email" /></div>
            <div><label htmlFor="phone" className="label">Phone <span className="font-normal text-muted">(optional)</span></label><input id="phone" type="tel" className="input" autoComplete="tel" {...a('phone')} {...register('phone')} /><E k="phone" /></div>
          </div>
          <div><label htmlFor="subject" className="label">Subject</label><input id="subject" className="input" {...a('subject')} {...register('subject')} /><E k="subject" /></div>
          <div><label htmlFor="message" className="label">Message</label><textarea id="message" rows={6} className="input" {...a('message')} {...register('message')} /><E k="message" /></div>
          <div className="absolute -left-[9999px]" aria-hidden><label htmlFor="website">Leave empty</label><input id="website" tabIndex={-1} autoComplete="off" {...register('website')} /></div>
          {ok && <Alert kind="success">{ok}</Alert>}
          {fail && <Alert kind="error">{fail}</Alert>}
          <div><button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send message'}</button></div>
        </form>
      </div>
    </section>
  );
}
