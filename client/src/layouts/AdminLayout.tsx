import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bot, CalendarCheck, ExternalLink, Image as ImageIcon, LayoutDashboard, LogOut, Mail, Menu, Settings, Wrench, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
  { to: '/admin/settings', label: 'Website settings', icon: Settings },
  { to: '/admin/ai', label: 'AI assistant', icon: Bot },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  if (loading) return <Spinner label="Checking your session" />;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-panel-2 hover:text-fg'}`;

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 p-4">
      <div className="mb-5 px-1"><Logo /></div>
      {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={link} onClick={() => setOpen(false)}><n.icon className="h-4 w-4" aria-hidden />{n.label}</NavLink>)}
      <div className="mt-auto border-t border-line pt-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted hover:text-fg"><ExternalLink className="h-4 w-4" aria-hidden />View website</a>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line bg-panel lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-line bg-panel">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded p-2 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          <p className="hidden text-sm text-muted lg:block">Admin dashboard</p>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-muted sm:inline">{user.email}</span>
            <button onClick={logout} className="btn btn-ghost btn-sm"><LogOut className="h-4 w-4" aria-hidden /> Log out</button>
          </div>
        </header>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
