import { Transform } from 'class-transformer';

/** Trim strings; turn empty strings into undefined so optional validators skip them. */
export const Trim = () =>
  Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const t = value.trim();
    return t === '' ? undefined : t;
  });

/** Trim but keep empty string (for fields that may be intentionally cleared). */
export const TrimKeep = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
