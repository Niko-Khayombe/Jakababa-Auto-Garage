import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { Logo } from './Logo';

export function Footer() {
  const { settings: s } = useSettings();
  const socials = Object.entries(s.socialLinks).filter(([, url]) => url);

  return (
    <footer className="border-t border-line bg-panel">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo name={s.businessName} />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{s.tagline}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            Automotive care and repair services. Contact our team to discuss your vehicle and request an appointment.
          </p>
        </div>

        <div>
          <h2 className="text-lg">Explore</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {[['/services', 'Services'], ['/gallery', 'Gallery'], ['/about', 'About'], ['/booking', 'Request an appointment'], ['/contact', 'Contact']].map(([to, label]) => (
              <li key={to}><Link className="hover:text-accent" to={to}>{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-lg">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {s.location && <li>{s.location}</li>}
            {s.phone && <li><a className="hover:text-accent" href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></li>}
            {s.email && <li><a className="hover:text-accent" href={`mailto:${s.email}`}>{s.email}</a></li>}
            {socials.map(([name, url]) => <li key={name}><a className="capitalize hover:text-accent" href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}
          </ul>
        </div>
      </div>

      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} {s.businessName} · All rights reserved · <Link to="/admin/login" className="hover:text-accent">Staff login</Link>
      </div>
    </footer>
  );
}
