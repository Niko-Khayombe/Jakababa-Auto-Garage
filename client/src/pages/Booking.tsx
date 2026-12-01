import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Alert, ErrorState, Spinner } from '../components/ui';
import { useAsync, useTitle } from '../hooks/useAsync';
import { ApiError, api } from '../services/api';

const todayNairobi = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi' }).format(new Date());
const TIMES = Array.from({ length: 19 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);

const schema = z.object({
  customerName: z.string().trim().min(2, 'Enter your full name').max(100),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/, 'Enter a valid phone number, e.g. +254 700 000 000'),
  email: z.string().trim().max(254).refine((v) => v === '' || z.email().safeParse(v).success, 'Enter a valid email address'),
  vehicleMake: z.string().trim().min(2, 'Enter the vehicle make, e.g. Toyota').max(60),
  vehicleModel: z.string().trim().min(1, 'Enter the vehicle model, e.g. Axio').max(60),
  registrationNumber: z.string().trim().max(15, 'Registration is too long'),
  serviceId: z.string().min(1, 'Choose a service'),
  preferredDate: z.string().min(1, 'Choose a date').refine((v) => v >= todayNairobi(), 'Choose today or a future date'),
  preferredTime: z.string().min(1, 'Choose a time'),
  description: z.string().trim().min(10, 'Describe the problem in at least 10 characters').max(2000),
  notes: z.string().trim().max(1000),
  website: z.string().max(0), // honeypot
});
type FormValues = z.infer<typeof schema>;

function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}{optional && <span className="font-normal text-muted"> (optional)</span>}</label>
      {children}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

export default function Booking() {
  useTitle('Request a service — Jakababa Auto Garage');
  const [params] = useSearchParams();
  const services = useAsync(() => api.services(), []);
  const [done, setDone] = useState<{ message: string } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { customerName: '', phone: '', email: '', vehicleMake: '', vehicleModel: '', registrationNumber: '', serviceId: '', preferredDate: '', preferredTime: '', description: '', notes: '', website: '' },
  });

  useEffect(() => {
    const pre = params.get('service');
    if (pre && services.data?.some((s) => s.id === pre)) setValue('serviceId', pre);
  }, [params, services.data, setValue]);

  async function onSubmit(v: FormValues) {
    setServerError(null);
    try {
      const body: Record<string, unknown> = { ...v };
      for (const k of ['email', 'registrationNumber', 'notes', 'website']) if (!body[k]) delete body[k];
      const res = await api.createAppointment(body);
      setDone({ message: res.message });
      reset();
    } catch (e) {
      setServerError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  if (done) {
    return (
      <section className="section">
        <div className="container-x max-w-2xl text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-ok" aria-hidden />
          <h1 className="mt-4 text-5xl">Request received</h1>
          <p className="prose-muted mt-3">{done.message}</p>
          <div className="mt-8 flex justify-center gap-3">
            <button className="btn btn-ghost" onClick={() => setDone(null)}>Send another request</button>
            <Link to="/" className="btn btn-primary">Back to home</Link>
          </div>
        </div>
      </section>
    );
  }

  const err = (k: keyof FormValues) => errors[k]?.message as string | undefined;
  const a11y = (k: keyof FormValues) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined });

  return (
    <section className="section">
      <div className="container-x max-w-3xl">
        <h1 className="text-5xl sm:text-6xl">Request a service</h1>
        <p className="prose-muted mt-3">Tell us about your vehicle and what it needs. This is an appointment <strong className="text-fg">request</strong>, not a confirmed booking — the garage will contact you to confirm a date and time.</p>

        {services.loading ? <Spinner label="Loading services" /> : services.error ? <div className="mt-8"><ErrorState message={services.error} onRetry={services.reload} /></div> : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="panel mt-8 grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <Field id="customerName" label="Full name" error={err('customerName')}><input id="customerName" className="input" autoComplete="name" {...a11y('customerName')} {...register('customerName')} /></Field>
            <Field id="phone" label="Phone number" error={err('phone')}><input id="phone" type="tel" className="input" autoComplete="tel" placeholder="+254 700 000 000" {...a11y('phone')} {...register('phone')} /></Field>
            <Field id="email" label="Email address" optional error={err('email')}><input id="email" type="email" className="input" autoComplete="email" {...a11y('email')} {...register('email')} /></Field>
            <Field id="registrationNumber" label="Vehicle registration" optional error={err('registrationNumber')}><input id="registrationNumber" className="input uppercase" placeholder="KAA 000A" {...a11y('registrationNumber')} {...register('registrationNumber')} /></Field>
            <Field id="vehicleMake" label="Vehicle make" error={err('vehicleMake')}><input id="vehicleMake" className="input" placeholder="Toyota" {...a11y('vehicleMake')} {...register('vehicleMake')} /></Field>
            <Field id="vehicleModel" label="Vehicle model" error={err('vehicleModel')}><input id="vehicleModel" className="input" placeholder="Axio" {...a11y('vehicleModel')} {...register('vehicleModel')} /></Field>
            <div className="sm:col-span-2">
              <Field id="serviceId" label="Requested service" error={err('serviceId')}>
                <select id="serviceId" className="input" {...a11y('serviceId')} {...register('serviceId')}>
                  <option value="">Choose a service…</option>
                  {services.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
            </div>
            <Field id="preferredDate" label="Preferred date" error={err('preferredDate')}><input id="preferredDate" type="date" min={todayNairobi()} className="input" {...a11y('preferredDate')} {...register('preferredDate')} /></Field>
            <Field id="preferredTime" label="Preferred time" error={err('preferredTime')}>
              <select id="preferredTime" className="input" {...a11y('preferredTime')} {...register('preferredTime')}>
                <option value="">Choose a time…</option>
                {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2"><Field id="description" label="Describe the problem" error={err('description')}><textarea id="description" rows={4} className="input" placeholder="What happened, and what would you like done?" {...a11y('description')} {...register('description')} /></Field></div>
            <div className="sm:col-span-2"><Field id="notes" label="Additional notes" optional error={err('notes')}><textarea id="notes" rows={2} className="input" {...a11y('notes')} {...register('notes')} /></Field></div>

            {/* Honeypot: hidden from people and assistive tech */}
            <div className="absolute -left-[9999px]" aria-hidden>
              <label htmlFor="website">Leave this field empty</label>
              <input id="website" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>

            {serverError && <div className="sm:col-span-2"><Alert kind="error">{serverError}</Alert></div>}
            <div className="sm:col-span-2"><button className="btn btn-primary w-full sm:w-auto" disabled={isSubmitting}>{isSubmitting ? 'Sending request…' : 'Send appointment request'}</button></div>
          </form>
        )}
      </div>
    </section>
  );
}
