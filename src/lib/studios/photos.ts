import { STUDIOS } from '@/data/studios';

export function nextPhoto(index: number, count: number, dir: 1 | -1): number {
  return (index + dir + count) % count;
}

/** undefined → 0 (default set); unknown slug → -1. */
export function findSetIndex(slug: string | undefined): number {
  if (slug === undefined) return 0;
  return STUDIOS.findIndex((s) => s.slug === slug);
}
