import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Empty, ErrorState, Img, Spinner, formatKes } from '../components/ui';
import { useAsync, useTitle } from '../hooks/useAsync';
import { api } from '../services/api';
import { CATEGORY_LABELS } from '../types';

export default function Services() {
  useTitle('Services — Jakababa Auto Garage');
  const { data, loading, error, reload } = useAsync(() => api.services(), []);
  return (
    <section className="section">
      <div className="container-x">
        <h1 className="text-5xl sm:text-6xl">Our services</h1>
        <p className="prose-muted mt-3 max-w-2xl">Spray painting and body works are our main specialties. Prices depend on the vehicle and the amount of work, so final quotes follow an inspection.</p>
        <div className="mt-10">
          {loading ? <Spinner label="Loading services" /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <Empty title="No services listed yet" hint="Please check back soon or contact the garage." /> : (
            <div className="space-y-12">
              {data.map((s, i) => (
                <article key={s.id} id={s.slug} className="panel grid overflow-hidden lg:grid-cols-2">
                  <Img src={s.imageUrl ?? undefined} alt={`${s.name} — illustrative image`} className={`h-64 w-full object-cover lg:h-full ${i % 2 ? 'lg:order-2' : ''}`} />
                  <div className="p-6 sm:p-8">
                    <p className="text-xs text-muted">{CATEGORY_LABELS[s.category]}</p>
                    <h2 className="mt-1 text-4xl">{s.name}</h2>
                    <p className="prose-muted mt-3">{s.description}</p>
                    {s.features.length > 0 && (
                      <>
                        <h3 className="mt-5 text-xl">What is included</h3>
                        <ul className="mt-2 grid gap-1.5 text-sm text-muted sm:grid-cols-2">
                          {s.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />{f}</li>)}
                        </ul>
                      </>
                    )}
                    {s.benefits.length > 0 && (
                      <>
                        <h3 className="mt-5 text-xl">Benefits</h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">{s.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
                      </>
                    )}
                    <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                      <Link to={`/booking?service=${s.id}`} className="btn btn-primary">Request this service</Link>
                      <Link to="/contact" className="text-sm font-semibold text-accent">Ask a question</Link>
                      {s.startingPrice != null && <span className="text-sm text-muted">From <strong className="text-fg">{formatKes(s.startingPrice)}</strong></span>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
