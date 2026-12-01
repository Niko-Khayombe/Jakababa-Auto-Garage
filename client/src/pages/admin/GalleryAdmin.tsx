import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Alert, ConfirmDialog, Empty, ErrorState, Img, Modal, Spinner } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks/useAsync';
import { api } from '../../services/api';
import { CATEGORY_LABELS, type GalleryItem, type ServiceCategory } from '../../types';

const empty = { title: '', description: '', category: 'SPRAY_PAINTING' as ServiceCategory, imageUrl: '', isStockImage: true };

export default function GalleryAdmin() {
  useTitle('Gallery — Admin');
  const { data, loading, error, reload } = useAsync(() => api.gallery(), []);
  const [editing, setEditing] = useState<GalleryItem | 'new' | null>(null);
  const [draft, setDraft] = useState(empty);
  const [toDelete, setToDelete] = useState<GalleryItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  function open(g: GalleryItem | 'new') {
    setFormError(null); setEditing(g);
    setDraft(g === 'new' ? empty : { title: g.title, description: g.description ?? '', category: g.category, imageUrl: g.imageUrl, isStockImage: g.isStockImage });
  }
  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setFormError(null);
    const body: Record<string, unknown> = { title: draft.title.trim(), category: draft.category, imageUrl: draft.imageUrl.trim(), isStockImage: draft.isStockImage };
    if (draft.description.trim()) body.description = draft.description.trim();
    try {
      if (editing === 'new') await api.createGallery(body); else if (editing) await api.updateGallery(editing.id, body);
      setEditing(null); setMsg({ kind: 'success', text: 'Gallery entry saved.' }); reload();
    } catch (err) { setFormError((err as Error).message); } finally { setBusy(false); }
  }
  async function del() {
    if (!toDelete) return; setBusy(true);
    try { await api.deleteGallery(toDelete.id); setMsg({ kind: 'success', text: 'Gallery entry deleted.' }); reload(); }
    catch (err) { setMsg({ kind: 'error', text: (err as Error).message }); } finally { setToDelete(null); setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3"><h1 className="text-4xl">Gallery</h1><button className="btn btn-primary btn-sm" onClick={() => open('new')}><Plus className="h-4 w-4" /> Add entry</button></div>
      <Alert kind="info">Images are added by URL. File upload needs a storage provider (not configured in this version). Only mark an entry as a real project when you have the owner’s permission and the photo is genuine.</Alert>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {loading ? <Spinner /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <Empty title="The gallery is empty" /> : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.map((g) => (
            <li key={g.id} className="panel overflow-hidden">
              <Img src={g.imageUrl} alt={g.title} className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="truncate font-medium">{g.title}</p>
                <p className="text-xs text-muted">{CATEGORY_LABELS[g.category]} · {g.isStockImage ? 'Stock image' : 'Customer project'}</p>
                <div className="mt-3 flex gap-2"><button className="btn btn-ghost btn-sm" onClick={() => open(g)}><Pencil className="h-4 w-4" /> Edit</button><button className="btn btn-danger btn-sm" onClick={() => setToDelete(g)} aria-label={`Delete ${g.title}`}><Trash2 className="h-4 w-4" /></button></div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <Modal title={editing === 'new' ? 'Add gallery entry' : 'Edit gallery entry'} onClose={() => setEditing(null)}>
          <form onSubmit={save} className="space-y-4">
            <div><label htmlFor="t" className="label">Title</label><input id="t" required minLength={2} className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
            <div><label htmlFor="c" className="label">Category</label><select id="c" className="input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as ServiceCategory })}>{Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label htmlFor="u" className="label">Image URL</label><input id="u" required type="text" className="input" placeholder="/images/generated/gallery-spray-1.webp" value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} /></div>
            <div><label htmlFor="d" className="label">Description <span className="font-normal text-muted">(optional)</span></label><textarea id="d" rows={2} className="input" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.isStockImage} onChange={(e) => setDraft({ ...draft, isStockImage: e.target.checked })} className="accent-[#E6A817]" /> This is a stock or illustrative image, not a customer project</label>
            {formError && <Alert kind="error">{formError}</Alert>}
            <div className="flex justify-end gap-3"><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
          </form>
        </Modal>
      )}
      {toDelete && <ConfirmDialog title="Delete gallery entry?" message={`“${toDelete.title}” will be removed from the website.`} busy={busy} onConfirm={del} onCancel={() => setToDelete(null)} />}
    </div>
  );
}
