import { useState } from 'react';
import { MailOpen, Trash2 } from 'lucide-react';
import { Alert, ConfirmDialog, Empty, ErrorState, Modal, Pagination, Spinner, formatDateTime } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';
import type { Enquiry } from '../../types';

export default function Enquiries() {
  useTitle('Enquiries — Admin');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [unread, setUnread] = useState(false);
  const [open, setOpen] = useState<Enquiry | null>(null);
  const [toDelete, setToDelete] = useState<Enquiry | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const { data, loading, error, reload } = useAsync(() => api.enquiries({ page, pageSize: 10, search: q, isRead: unread ? false : undefined }), [page, q, unread]);

  async function view(e: Enquiry) {
    setOpen(e);
    if (!e.isRead) { try { await api.markEnquiryRead(e.id); reload(); } catch { /* shown on next load */ } }
  }
  async function markRead(e: Enquiry) {
    try { await api.markEnquiryRead(e.id); reload(); } catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); }
  }
  async function del() {
    if (!toDelete) return;
    setBusy(true);
    try { await api.deleteEnquiry(toDelete.id); setToDelete(null); setOpen(null); setMsg({ kind: 'success', text: 'Enquiry deleted.' }); reload(); }
    catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); setToDelete(null); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Customer enquiries</h1>
      <form className="panel flex flex-wrap items-end gap-3 p-4" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search.trim()); }}>
        <div className="min-w-56 flex-1"><label htmlFor="s" className="label">Search</label><input id="s" className="input" placeholder="Name, email, subject or message" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <label className="flex items-center gap-2 pb-2.5 text-sm"><input type="checkbox" checked={unread} onChange={(e) => { setUnread(e.target.checked); setPage(1); }} className="accent-[#E6A817]" /> Unread only</label>
        <button className="btn btn-primary btn-sm mb-1">Search</button>
      </form>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.items.length ? <Empty title="No enquiries found" /> : (
        <ul className="panel divide-y divide-line">
          {data.items.map((e) => (
            <li key={e.id} className="flex items-start justify-between gap-3 p-4">
              <button className="min-w-0 flex-1 text-left" onClick={() => view(e)}>
                <p className={`truncate ${e.isRead ? '' : 'font-semibold'}`}>{!e.isRead && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-accent align-middle" aria-label="Unread" />}{e.subject}</p>
                <p className="truncate text-sm text-muted">{e.name} · {e.email} · {formatDateTime(e.createdAt)}</p>
                <p className="mt-1 line-clamp-1 text-sm text-muted">{e.message}</p>
              </button>
              <div className="flex shrink-0 gap-1">
                {!e.isRead && <button className="btn btn-ghost btn-sm" onClick={() => markRead(e)} aria-label="Mark as read"><MailOpen className="h-4 w-4" /></button>}
                <button className="btn btn-danger btn-sm" onClick={() => setToDelete(e)} aria-label={`Delete enquiry from ${e.name}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      {open && (
        <Modal title={open.subject} onClose={() => setOpen(null)} wide>
          <p className="text-sm text-muted">{open.name} · <a className="text-accent" href={`mailto:${open.email}`}>{open.email}</a>{open.phone && <> · {open.phone}</>} · {formatDateTime(open.createdAt)}</p>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{open.message}</p>
        </Modal>
      )}
      {toDelete && <ConfirmDialog title="Delete enquiry?" message="This permanently deletes the message. This cannot be undone." busy={busy} onConfirm={del} onCancel={() => setToDelete(null)} />}
    </div>
  );
}
