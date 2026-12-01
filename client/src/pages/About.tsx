import { Link } from 'react-router-dom';
import { Img } from '../components/ui';
import { useSettings } from '../context/SettingsContext';
import { useTitle } from '../hooks/useAsync';

const values = [
  ['Careful assessment', 'Understand the condition of the vehicle before recommending work.'],
  ['Quality workmanship', 'Give attention to preparation, repair and finishing at every stage.'],
  ['Clear communication', 'Explain the proposed work and keep customers informed.'],
  ['Customer care', 'Treat every vehicle with care and respect every customer’s time.'],
];

export default function About() {
  useTitle('About — Jakababa Auto Garage');
  const { settings: s } = useSettings();

  return (
    <>
      <section className="section border-b border-line">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="text-5xl sm:text-6xl">About {s.businessName}</h1>
            <p className="prose-muted mt-5 text-lg">{s.description}</p>
          </div>
          <Img src="/images/generated/about-workshop.webp" alt="Automotive workshop and vehicle repair" className="w-full rounded-lg border border-line object-cover" />
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-4xl">Our approach</h2>
            <p className="prose-muted mt-3">
              Every vehicle has different needs. We focus on understanding the work required, explaining the available options and agreeing on the next steps before repairs begin.
            </p>
          </div>
          <div>
            <h2 className="text-4xl">Our commitment</h2>
            <p className="prose-muted mt-3">
              From bodywork and paint to mechanical servicing and detailing, the aim is to make vehicle care straightforward through clear communication and careful attention to the work.
            </p>
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-panel">
        <div className="container-x">
          <h2 className="h-section">What matters to us</h2>
          <dl className="mt-8 grid gap-6 sm:grid-cols-2">
            {values.map(([title, description]) => (
              <div key={title} className="border-l-2 border-accent pl-4">
                <dt className="font-display text-2xl">{title}</dt>
                <dd className="prose-muted mt-1 text-sm">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container-x max-w-3xl">
          <h2 className="h-section">Vehicle care, made clearer</h2>
          <ul className="prose-muted mt-6 list-disc space-y-2 pl-5">
            <li>Explore the available automotive services.</li>
            <li>Share your vehicle details and describe the work you need.</li>
            <li>Request an appointment for the team to review.</li>
            <li>Discuss the assessment, quotation and next steps before work proceeds.</li>
          </ul>
          <Link to="/booking" className="btn btn-primary mt-8">Request an appointment</Link>
        </div>
      </section>
    </>
  );
}
