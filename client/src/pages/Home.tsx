import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, MessageCircle, PaintBucket, ShieldCheck, Wrench, Gauge } from 'lucide-react';
import { Img, Spinner, ErrorState } from '../components/ui';
import { ServiceCard } from '../components/ServiceCard';
import { useSettings } from '../context/SettingsContext';
import { useAsync, useTitle } from '../hooks/useAsync';
import { api } from '../services/api';
import { CATEGORY_LABELS } from '../types';

const reasons = [
  { icon: PaintBucket, title: 'Paint and body under one roof', text: 'Panel repair and paint are planned together, so the finish is not an afterthought to the dent work.' },
  { icon: Gauge, title: 'Diagnose before we replace', text: 'Computer scanning narrows down faults first, so you are not paying for guesswork.' },
  { icon: ShieldCheck, title: 'Straight answers', text: 'We explain what the car needs and why. Quotes follow an inspection, not a guess over chat.' },
  { icon: Wrench, title: 'Built for Kenyan roads', text: 'Suspension, brakes and underbody care for the potholes and dust your vehicle actually meets.' },
];

const stages = [
  { name: 'Inspect', text: 'We look over the vehicle and agree on what needs doing.' },
  { name: 'Prepare', text: 'Damage is repaired, panels are sanded and masked.' },
  { name: 'Colour', text: 'The colour is matched and the base coat is sprayed.' },
  { name: 'Finish', text: 'Clear coat, polish and a final check before handover.' },
];

const faqs = [
  ['What is the difference between body works and spray painting?', 'Body works repair the shape and structure of the vehicle (dents, panels, bumpers). Spray painting restores the finish. Accident repairs usually need both, in that order.'],
  ['Can I get a price online?', 'Final prices depend on the vehicle and the damage, so quotes follow an inspection. Any starting prices shown on a service are only a guide.'],
  ['Is an appointment request a confirmed booking?', 'No. A request goes to the garage team, who contact you to confirm a date and time.'],
  ['Do you work on company or fleet vehicles?', 'Yes — mention the number of vehicles in your request or enquiry and the team will follow up.'],
];

export default function Home() {
  useTitle('Jakababa Auto Garage — Spray painting & body works');
  const { settings: s } = useSettings();
  const services = useAsync(() => api.services(), []);
  const gallery = useAsync(() => api.gallery(), []);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-line">
        <Img src="/images/generated/hero-garage.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover" loading="eager" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-transparent" />
        <div className="container-x flex min-h-[32rem] flex-col justify-center py-16 sm:min-h-[40rem] sm:py-20">
          <p className="hero-in text-sm font-semibold text-accent">{s.location ? `Spray painting · Body works · ${s.location}` : 'Spray painting · Body works · Automotive care'}</p>
          <h1 className="hero-in-2 mt-4 max-w-3xl text-5xl leading-[0.98] sm:text-7xl sm:leading-[0.95] lg:text-8xl">{s.tagline || 'Bringing Your Car Back to Life.'}</h1>
          <p className="hero-in-3 mt-5 max-w-xl text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
            Resprays, dent and accident repair, mechanical work, diagnostics and detailing. Paint and bodywork are what we are known for.
          </p>
          <div className="hero-in-3 mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Link to="/booking" className="btn btn-primary w-full sm:w-auto">Book a Service <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link to="/services" className="btn btn-ghost w-full sm:w-auto">Explore Our Services</Link>
          </div>
        </div>
      </section>

      {/* Featured services */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="h-section">Featured services</h2>
              <p className="prose-muted mt-2 max-w-xl">Spray painting and body works come first. The rest keeps the car running and looking right.</p>
            </div>
            <Link to="/services" className="text-sm font-semibold text-accent">See all services</Link>
          </div>
          <div className="mt-8">
            {services.loading ? <Spinner label="Loading services" /> : services.error ? <ErrorState message={services.error} onRetry={services.reload} /> : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {services.data?.slice(0, 3).map((sv, i) => <ServiceCard key={sv.id} service={sv} featured={i === 0} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="section border-y border-line bg-panel">
        <div className="container-x">
          <h2 className="h-section max-w-2xl">Why choose Jakababa</h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.title} className="flex gap-4">
                <r.icon className="mt-1 h-6 w-6 shrink-0 text-accent" aria-hidden />
                <div><h3 className="text-xl">{r.title}</h3><p className="prose-muted mt-1 text-sm">{r.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section">
        <div className="container-x">
          <h2 className="h-section">How our process works</h2>
          <p className="prose-muted mt-2 max-w-xl">A repaint is built in layers. So is the job.</p>
          <div className="paint-layers mt-8 h-2 rounded-full" aria-hidden />
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map((st, i) => (
              <li key={st.name}>
                <p className="font-display text-3xl text-accent">{i + 1}. {st.name}</p>
                <p className="prose-muted mt-1 text-sm">{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Gallery preview */}
      <section className="section border-t border-line bg-panel">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="h-section">Our work</h2>
              <p className="prose-muted mt-2">Explore our automotive gallery. Illustrative images are labelled, while genuine customer projects are identified separately.</p>
            </div>
            <Link to="/gallery" className="text-sm font-semibold text-accent">Open the gallery</Link>
          </div>
          <div className="mt-8">
            {gallery.loading ? <Spinner /> : gallery.error ? <ErrorState message={gallery.error} onRetry={gallery.reload} /> : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {gallery.data?.slice(0, 4).map((g) => (
                  <figure key={g.id} className="overflow-hidden rounded-lg border border-line">
                    <Img src={g.imageUrl} alt={`${g.title} (${CATEGORY_LABELS[g.category]}) — ${g.isStockImage ? 'illustrative image' : 'customer project'}`} className="aspect-[4/3] w-full object-cover" />
                    <figcaption className="px-3 py-2 text-xs text-muted">{g.isStockImage ? "Illustrative image" : "Customer project"}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container-x max-w-3xl">
          <h2 className="h-section">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}<ChevronDown className="h-5 w-5 shrink-0 text-accent transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="prose-muted mt-3 text-sm">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="border-t border-line bg-accent text-ink">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-4xl sm:text-5xl">Got a car that needs attention?</h2>
            <p className="mt-2 max-w-lg text-ink/80">Send a request or ask a question. A person replies and confirms any booking.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/booking" className="btn bg-ink text-fg hover:bg-panel">Book a Service</Link>
            <Link to="/contact" className="btn border border-ink/40 hover:bg-ink/10"><MessageCircle className="h-4 w-4" aria-hidden /> Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
