import type { LocationId, StudioSet } from '@/types/studio';

/** 0 = any; otherwise the lower bound of the option (1, 2, "3–4" → 3, 5). */
export type GuestFilter = 0 | 1 | 2 | 3 | 5;
export type LocationFilter = 'all' | LocationId;
export interface Filters {
  location: LocationFilter;
  guests: GuestFilter;
}

export const DEFAULT_FILTERS: Filters = { location: 'all', guests: 0 };

export function matches(set: StudioSet, f: Filters): boolean {
  return (f.location === 'all' || set.locationId === f.location) && set.capacity.max >= f.guests;
}
