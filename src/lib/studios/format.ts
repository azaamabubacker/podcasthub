import type { OpeningHours } from '@/types/studio';

export function titleCase(s: string | null): string | null {
  if (s === null) return null;
  return s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

function to12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, '0')} ${suffix}` : `${hour} ${suffix}`;
}

export function formatHours(h: OpeningHours): string {
  return `${h.days} · ${to12h(h.opens)} – ${to12h(h.closes)}`;
}
