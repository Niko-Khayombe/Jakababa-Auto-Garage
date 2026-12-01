import { useState } from 'react';
import { Empty, ErrorState, Img, Modal, Spinner } from '../components/ui';
import { useAsync, useTitle } from '../hooks/useAsync';
import { api } from '../services/api';
import { CATEGORY_LABELS, type GalleryItem, type ServiceCategory } from '../types';

const FILTERS: (ServiceCategory | 'ALL')[] = ['ALL', 'SPRAY_PAINTING', 'BODY_WORKS', 'MECHANICAL', 'DETAILING'];

export default function Gallery() {
  useTitle('Our Work — Jakababa Auto Garage');
  const [cat, setCat] = useState<ServiceCategory | 'ALL'>('ALL');
  const [active, setActive] = useState<GalleryItem | null>(null);
  const { data, loading, error, reload } = useAsync(() => api.gallery(cat === 'ALL' ? undefined : cat), [cat]);

  return (
    <section className="section">
      <div className="container-x">
        <h1 className="text-5xl sm:text-6xl">Our work</h1>
        <p className="prose-muted mt-3 max-w-2xl">Illustrative images are labelled clearly. Customer project photos are identified separately.</p>
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setCat(f)} aria-pressed={cat === f}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${cat === f ? 'border-accent bg-accent text-ink' : 'border-line text-muted hover:border-accent hover:text-fg'}`}>
              {f === 'ALL' ? 'All' : CATEGORY_LABELS[f]}
            </button>
          ))}
        </div>
        <div className="mt-8">
          {loading ? <Spinner label="Loading gallery" /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? <Empty title="Nothing in this category yet" /> : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((g) => (
                <li key={g.id}>
                  <button onClick={() => setActive(g)} className="group block w-full overflow-hidden rounded-lg border border-line text-left hover:border-accent">
                    <Img src={g.imageUrl} alt={`${g.title} — ${g.isStockImage ? 'illustrative image' : 'customer project photo'}`} className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                    <div className="flex flex-col items-start gap-1 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                      <span className="text-sm font-medium">{g.title}</span>
                      <span className="text-xs text-muted">{CATEGORY_LABELS[g.category]} · {g.isStockImage ? 'Illustrative image' : 'Customer project'}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {active && (
        <Modal title={active.title} onClose={() => setActive(null)} wide>
          <Img src={active.imageUrl} alt={active.title} className="w-full rounded-md" />
          <p className="mt-3 text-sm text-muted">{CATEGORY_LABELS[active.category]}{active.description ? ` · ${active.description}` : ''}</p>
          {active.isStockImage && <p className="mt-1 text-xs text-muted">Illustrative image — not a verified customer project.</p>}
        </Modal>
      )}
    </section>
  );
}
