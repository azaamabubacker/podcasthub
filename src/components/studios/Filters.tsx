'use client';

import type { Filters as FilterState, GuestFilter, LocationFilter } from '@/lib/studios/filter';

const LOCATION_OPTIONS: { value: LocationFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'media-city', label: 'Media City' },
  { value: 'difc', label: 'DIFC' },
  { value: 'szr', label: 'SZR' },
];
const GUEST_OPTIONS: { value: GuestFilter; label: string }[] = [
  { value: 0, label: 'Any' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3–4' },
  { value: 5, label: '5' },
];

interface Props {
  filters: FilterState;
  matchCount: number;
  total: number;
  onLocation: (v: LocationFilter) => void;
  onGuests: (v: GuestFilter) => void;
  onReset: () => void;
}

export function Filters({ filters, matchCount, total, onLocation, onGuests, onReset }: Props) {
  return (
    <div className="filters">
      <span className="filters-label">
        Location
      </span>
      <div className="tabs" role="group" aria-label="Filter by location">
        {LOCATION_OPTIONS.map((o) => (
          <button key={o.value} type="button" aria-pressed={filters.location === o.value} onClick={() => onLocation(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      <span className="filters-label">Guests</span>
      <div className="tabs" role="group" aria-label="Filter by guests">
        {GUEST_OPTIONS.map((o) => (
          <button key={o.value} type="button" aria-pressed={filters.guests === o.value} onClick={() => onGuests(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="filters-count" aria-live="polite">
        {matchCount > 0 ? `${matchCount} of ${total} sets match` : 'No sets match. Try fewer guests.'}
      </p>
      {matchCount === 0 && (
        <button type="button" className="pill filters-reset" onClick={onReset}>
          Reset filters
        </button>
      )}
    </div>
  );
}
