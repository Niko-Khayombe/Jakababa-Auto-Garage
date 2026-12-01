import { useState } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import { Alert, ConfirmDialog, Empty, ErrorState, Modal, Pagination, Spinner, StatusBadge, formatDate, formatDateTime } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { STATUS_LABELS, type Appointment, type AppointmentStatus } from '../../types';

const NEXT: Record<AppointmentStatus, { to: AppointmentStatus; label: string }[]> = {
  PENDING: [{ to: 'CONFIRMED', label: 'Confirm' }, { to: 'CANCELLED', label: 'Cancel' }],
  CONFIRMED: [{ to: 'IN_PROGRESS', label: 'Mark in progress' }, { to: 'CANCELLED', label: 'Cancel' }],
  IN_PROGRESS: [{ to: 'COMPLETED', label: 'Mark completed' }, { to: 'CANCELLED', label: 'Cancel' }],
  COMPLETED: [], CANCELLED: [],
};

export default function Appointments() {
  useTitle('Appointments — Admin');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [toDelete, setToDelete] = useState<Appointment | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const { data, loading, error, reload } = useAsync(() => api.appointments({ page, pageSize: 10, status, date, search: q }), [page, status, date, q]);

  async function change(a: Appointment, to: AppointmentStatus) {
    setBusy(true); setMsg(null);
    try { const u = await api.setAppointmentStatus(a.id, to); setSelected((s) => (s && s.id === a.id ? { ...s, ...u } : s)); setMsg({ kind: 'success', text: `Marked ${STATUS_LABELS[to].toLowerCase()}.` }); reload(); }
    catch (e) { setMsg({ kind: 'error', text: (e as Error).message }); }
    finally { setBusy(false); }
  }
  async function del() {
    if (!toDelete) return;
    setBusy(true);
    try { await api.deleteAppointment(toDelete.id); setToDelete(null); setSelected(null); setMsg({ kind: 'success', text: 'Appointment deleted.' }); reload(); }
    catch (e) { setMsg({ kind: 'error', text: (e as Error).message }); setToDelete(null); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Appointments</h1>
      <form className="panel grid gap-3 p-4 sm:grid-cols-4" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search.trim()); }}>
        <div className="sm:col-span-2"><label htmlFor="s" className="label">Search</label><input id="s" className="input" placeholder="Name, phone, vehicle or registration" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div><label htmlFor="st" className="label">Status</label>
          <select id="st" className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All</option>{Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></div>
        <div><label htmlFor="d" className="label">Preferred date</label><input id="d" type="date" className="input" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} /></div>
        <div className="flex gap-2 sm:col-span-4"><button className="btn btn-primary btn-sm">Search</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setQ(''); setStatus(''); setDate(''); setPage(1); }}>Clear filters</button></div>
      </form>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.items.length ? <Empty title="No appointments match" hint="Try clearing the filters." /> : (
        <div className="panel table-wrap">
          <table className="w-full min-w-[44rem]">
            <thead className="border-b border-line"><tr><th className="th">Customer</th><th className="th">Vehicle</th><th className="th">Service</th><th className="th">Preferred</th><th className="th">Status</th><th className="th"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-line">
              {data.items.map((a) => (
                <tr key={a.id}>
                  <td className="td"><p className="font-medium">{a.customerName}</p><p className="text-xs text-muted">{a.phone}</p></td>
                  <td className="td">{a.vehicleMake} {a.vehicleModel}<p className="text-xs text-muted">{a.registrationNumber}</p></td>
                  <td className="td">{a.serviceName}</td>
                  <td className="td">{formatDate(a.preferredDate)}<p className="text-xs text-muted">{a.preferredTime}</p></td>
                  <td className="td"><StatusBadge status={a.status} /></td>
                  <td className="td"><div className="flex justify-end gap-1">
                    <button className="btn btn-ghost btn-sm" onClick={() => setSelected(a)} aria-label={`View ${a.customerName}`}><Eye className="h-4 w-4" /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => setToDelete(a)} aria-label={`Delete ${a.customerName}`}><Trash2 className="h-4 w-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}

      {selected && (
        <Modal title="Appointment details" onClose={() => setSelected(null)} wide>
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {([['Customer', selected.customerName], ['Phone', selected.phone], ['Email', selected.email || '—'], ['Vehicle', `${selected.vehicleMake} ${selected.vehicleModel}`], ['Registration', selected.registrationNumber || '—'], ['Service', selected.serviceName], ['Preferred date', formatDate(selected.preferredDate)], ['Preferred time', selected.preferredTime], ['Requested', formatDateTime(selected.createdAt)]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-xs text-muted">{k}</dt><dd>{v}</dd></div>
            ))}
            <div><dt className="text-xs text-muted">Status</dt><dd><StatusBadge status={selected.status} /></dd></div>
            <div className="sm:col-span-2"><dt className="text-xs text-muted">Problem description</dt><dd className="whitespace-pre-line">{selected.description}</dd></div>
            {selected.notes && <div className="sm:col-span-2"><dt className="text-xs text-muted">Notes</dt><dd className="whitespace-pre-line">{selected.notes}</dd></div>}
          </dl>
          <div className="mt-6 flex flex-wrap gap-2">
            {NEXT[selected.status].map((n) => (
              <button key={n.to} disabled={busy} onClick={() => change(selected, n.to)} className={`btn btn-sm ${n.to === 'CANCELLED' ? 'btn-danger' : 'btn-primary'}`}>{n.label}</button>
            ))}
            {NEXT[selected.status].length === 0 && <p className="text-sm text-muted">This appointment is {STATUS_LABELS[selected.status].toLowerCase()} and can’t change status.</p>}
          </div>
        </Modal>
      )}
      {toDelete && <ConfirmDialog title="Delete appointment?" message={`This permanently deletes the request from ${toDelete.customerName}. This cannot be undone.`} busy={busy} onConfirm={del} onCancel={() => setToDelete(null)} />}
    </div>
  );
}
