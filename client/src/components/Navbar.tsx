import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { Logo } from './Logo';

const links = [
  { to: '/', label: 'Home', end: true }, { to: '/services', label: 'Services' }, { to: '/gallery', label: 'Our Work' },
  { to: '/about', label: 'About' }, { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { settings } = useSettings();
  useEffect(() => setOpen(false), [pathname]);

  const cls = ({ isActive }: { isActive: boolean }) =>
    `rounded px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-muted hover:text-fg'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo name={settings.businessName} />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={cls}>{l.label}</NavLink>)}
          <NavLink to="/booking" className="btn btn-primary ml-3 !py-2">Book a Service</NavLink>
        </nav>
        <button className="rounded p-2 md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="container-x flex flex-col gap-1 border-t border-line pb-4 pt-2 md:hidden">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={cls}>{l.label}</NavLink>)}
          <NavLink to="/booking" className="btn btn-primary mt-2">Book a Service</NavLink>
        </nav>
      )}
    </header>
  );
}
