import { Link } from 'react-router-dom';

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="12" fill="#E6A817" />
      <path d="M14 46 L27 16 H36 L23 46Z M31 46 L44 16 H53 L40 46Z" fill="#101318" />
    </svg>
  );
}

export function Logo({ name = 'Jakababa Auto Garage' }: { name?: string }) {
  const [first, ...rest] = name.split(' ');
  return (
    <Link to="/" className="flex items-center gap-3" aria-label={`${name} — home`}>
      <LogoMark />
      <span className="font-display text-2xl font-bold leading-none tracking-wide">
        {first}
        <span className="block text-xs font-semibold tracking-[0.2em] text-accent">{rest.join(' ')}</span>
      </span>
    </Link>
  );
}
