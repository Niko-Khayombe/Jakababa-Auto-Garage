import { Link } from 'react-router-dom';
import { ErrorState, Spinner, StatusBadge, formatDateTime } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';

export default function Dashboard() {
  useTitle('Overview — Admin');
  const { data, loading, error, reload } = useAsync(() => api.dashboard(), []);
  if (loading) return <Spinner />;
  if (error || !data) return <ErrorState message={error ?? 'Could not load the dashboard.'} onRetry={reload} />;
  const s = data.stats;
  const cards = [
    ['Total appointments', s.totalAppointments], ['Pending', s.pending], ['Confirmed', s.confirmed], ['Completed', s.completed],
    ['Total enquiries', s.totalEnquiries], ['Active services', s.activeServices],
  ] as const;
  return (
    <div className="space-y-8">
      <h1 className="text-4xl">Overview</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map(([label, n]) => (
          <div key={label} className="panel p-4"><p className="text-xs text-muted">{label}</p><p className="mt-1 font-display text-4xl">{n}</p></div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Recent appointments</h2><Link to="/admin/appointments" className="text-sm text-accent">View all</Link></div>
          {data.recentAppointments.length === 0 ? <p className="text-sm text-muted">No appointment requests yet.</p> : (
            <ul className="divide-y divide-line">
              {data.recentAppointments.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0"><p className="truncate font-medium">{a.customerName}</p><p className="truncate text-muted">{a.serviceName} · {a.vehicleMake} {a.vehicleModel}</p></div>
                  <div className="shrink-0 text-right"><StatusBadge status={a.status} /><p className="mt-1 text-xs text-muted">{formatDateTime(a.createdAt)}</p></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-2xl">Recent enquiries{s.unreadEnquiries > 0 && <span className="ml-2 text-sm text-accent">{s.unreadEnquiries} unread</span>}</h2><Link to="/admin/enquiries" className="text-sm text-accent">View all</Link></div>
          {data.recentEnquiries.length === 0 ? <p className="text-sm text-muted">No enquiries yet.</p> : (
            <ul className="divide-y divide-line">
              {data.recentEnquiries.map((e) => (
                <li key={e.id} className="py-3 text-sm">
                  <p className={`truncate ${e.isRead ? '' : 'font-semibold'}`}>{e.subject}</p>
                  <p className="truncate text-muted">{e.name} · {formatDateTime(e.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
