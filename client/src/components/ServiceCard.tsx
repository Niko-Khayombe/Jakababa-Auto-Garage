import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Service } from '../types';
import { CATEGORY_LABELS } from '../types';
import { Img, formatKes } from './ui';

export function ServiceCard({ service, featured }: { service: Service; featured?: boolean }) {
  return (
    <article className={`panel group flex flex-col overflow-hidden transition-colors hover:border-accent/60 ${featured ? 'sm:col-span-2' : ''}`}>
      <Img src={service.imageUrl ?? undefined} alt={`${service.name} — illustrative image`} className={`w-full object-cover ${featured ? 'h-56 sm:h-64' : 'h-44'}`} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-muted">{CATEGORY_LABELS[service.category]}</p>
        <h3 className="mt-1 text-2xl">{service.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{service.description}</p>
        {service.startingPrice != null && <p className="mt-3 text-sm">From <strong className="text-accent">{formatKes(service.startingPrice)}</strong></p>}
        <Link to={`/booking?service=${service.id}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent">
          Request this service <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
