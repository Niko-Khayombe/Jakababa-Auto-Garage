import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Alert, ConfirmDialog, Empty, ErrorState, Img, Modal, Spinner, formatKes } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { CATEGORY_LABELS, type Service, type ServiceCategory } from '../../types';

interface Draft { name: string; description: string; category: ServiceCategory; imageUrl: string; startingPrice: string; features: string; benefits: string; isActive: boolean; sortOrder: string }
const empty: Draft = { name: '', description: '', category: 'SPRAY_PAINTING', imageUrl: '', startingPrice: '', features: '', benefits: '', isActive: true, sortOrder: '0' };
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

export default function ServicesAdmin() {
  useTitle('Services — Admin');
  const { data, loading, error, reload } = useAsync(() => api.adminServices(), []);
  const [editing, setEditing] = useState<Service | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [toDelete, setToDelete] = useState<Service | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  function openEdit(s: Service | 'new') {
    setFormError(null); setEditing(s);
    setDraft(s === 'new' ? empty : { name: s.name, description: s.description, category: s.category, imageUrl: s.imageUrl ?? '', startingPrice: s.startingPrice?.toString() ?? '', features: s.features.join('\n'), benefits: s.benefits.join('\n'), isActive: s.isActive, sortOrder: String(s.sortOrder) });
  }
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setFormError(null);
    const body: Record<string, unknown> = {
      name: draft.name.trim(), description: draft.description.trim(), category: draft.category,
      features: lines(draft.features), benefits: lines(draft.benefits), isActive: draft.isActive, sortOrder: Number(draft.sortOrder) || 0,
      startingPrice: draft.startingPrice.trim() === '' ? null : Number(draft.startingPrice),
    };
    if (draft.imageUrl.trim()) body.imageUrl = draft.imageUrl.trim();
    try {
      if (editing === 'new') await api.createService(body); else if (editing) await api.updateService(editing.id, body);
      setEditing(null); setMsg({ kind: 'success', text: 'Service saved.' }); reload();
    } catch (err) { setFormError((err as Error).message); } finally { setBusy(false); }
  }
  async function toggle(s: Service) {
    try { await api.updateService(s.id, { isActive: !s.isActive }); reload(); } catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); }
  }
  async function del() {
    if (!toDelete) return; setBusy(true);
    try { await api.deleteService(toDelete.id); setMsg({ kind: 'success', text: 'Service deleted.' }); reload(); }
    catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); } finally { setToDelete(null); setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3"><h1 className="text-4xl">Services</h1><button className="btn btn-primary btn-sm" onClick={() => openEdit('new')}><Plus className="h-4 w-4" /> Add service</button></div>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <Empty title="No services yet" hint="Add your first service." /> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((s) => (
            <li key={s.id} className="panel flex gap-4 p-4">
              <Img src={s.imageUrl ?? undefined} alt="" className="h-24 w-28 shrink-0 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-2xl">{s.name}</p>
                <p className="text-xs text-muted">{CATEGORY_LABELS[s.category]}{s.startingPrice != null && <> · from {formatKes(s.startingPrice)}</>}</p>
                <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={s.isActive} onChange={() => toggle(s)} className="accent-[#E6A817]" /> {s.isActive ? 'Active (visible)' : 'Inactive (hidden)'}</label>
                <div className="mt-3 flex gap-2"><button className="btn btn-ghost btn-sm" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /> Edit</button><button className="btn btn-danger btn-sm" onClick={() => setToDelete(s)}><Trash2 className="h-4 w-4" /> Delete</button></div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <Modal title={editing === 'new' ? 'Add service' : 'Edit service'} onClose={() => setEditing(null)} wide>
          <form onSubmit={save} className="space-y-4">
            <div><label htmlFor="n" className="label">Name</label><input id="n" required minLength={2} className="input" value={draft.name} onChange={(e) => set('name', e.target.value)} /></div>
            <div><label htmlFor="d" className="label">Description</label><textarea id="d" required minLength={10} rows={3} className="input" value={draft.description} onChange={(e) => set('description', e.target.value)} /></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label htmlFor="c" className="label">Category</label><select id="c" className="input" value={draft.category} onChange={(e) => set('category', e.target.value as ServiceCategory)}>{Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              <div><label htmlFor="p" className="label">Starting price (KES, optional)</label><input id="p" type="number" min={0} className="input" value={draft.startingPrice} onChange={(e) => set('startingPrice', e.target.value)} /></div>
              <div><label htmlFor="o" className="label">Display order</label><input id="o" type="number" min={0} className="input" value={draft.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} /></div>
            </div>
            <div><label htmlFor="i" className="label">Image URL <span className="font-normal text-muted">(file upload isn’t available yet — paste a link or a /images/ path)</span></label><input id="i" className="input" placeholder="https://…" value={draft.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="f" className="label">Features (one per line)</label><textarea id="f" rows={5} className="input" value={draft.features} onChange={(e) => set('features', e.target.value)} /></div>
              <div><label htmlFor="b" className="label">Benefits (one per line)</label><textarea id="b" rows={5} className="input" value={draft.benefits} onChange={(e) => set('benefits', e.target.value)} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-[#E6A817]" /> Active (visible on the website)</label>
            {formError && <Alert kind="error">{formError}</Alert>}
            <div className="flex justify-end gap-3"><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save service'}</button></div>
          </form>
        </Modal>
      )}
      {toDelete && <ConfirmDialog title="Delete service?" message={`“${toDelete.name}” will be removed from the website. Existing appointments keep the service name. This cannot be undone.`} busy={busy} onConfirm={del} onCancel={() => setToDelete(null)} />}
    </div>
  );
}
