'use client';

import { useCallback, useReducer, useState } from 'react';
import { STUDIOS } from '@/data/studios';
import { nextPhoto } from '@/lib/studios/photos';
import { DEFAULT_FILTERS, matches, type Filters, type GuestFilter, type LocationFilter } from '@/lib/studios/filter';

export interface StudioState {
  index: number;
  photo: number;
  playing: boolean;
  videoError: boolean;
}

type Action =
  | { type: 'select'; index: number }
  | { type: 'step'; dir: 1 | -1 }
  | { type: 'photo'; photo: number }
  | { type: 'togglePlay' }
  | { type: 'videoError' };

function reducer(s: StudioState, a: Action): StudioState {
  switch (a.type) {
    case 'select':
      return a.index === s.index ? s : { index: a.index, photo: 0, playing: false, videoError: false };
    case 'step':
      return { ...s, photo: nextPhoto(s.photo, STUDIOS[s.index].images.length, a.dir), playing: false };
    case 'photo':
      return { ...s, photo: a.photo, playing: false };
    case 'togglePlay':
      return { ...s, playing: !s.playing, videoError: false };
    case 'videoError':
      return { ...s, playing: false, videoError: true };
  }
}

export function pathFor(index: number): string {
  return index === 0 ? '/studios' : `/studios/${STUDIOS[index].slug}`;
}

export function useStudioState(initialIndex: number) {
  const [state, dispatch] = useReducer(reducer, { index: initialIndex, photo: 0, playing: false, videoError: false });
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const select = useCallback((index: number) => {
    dispatch({ type: 'select', index });
    window.history.replaceState(window.history.state, '', pathFor(index));
  }, []);

  /** Apply filters; if the selected set no longer matches, jump to the first match (if any). */
  const applyFilters = (next: Filters) => {
    setFilters(next);
    if (matches(STUDIOS[state.index], next)) return;
    const first = STUDIOS.findIndex((s) => matches(s, next));
    if (first >= 0) select(first);
  };
  const matched = STUDIOS.map((s) => matches(s, filters));

  return {
    ...state,
    filters,
    matched,
    setLocation: (location: LocationFilter) => applyFilters({ ...filters, location }),
    setGuests: (guests: GuestFilter) => applyFilters({ ...filters, guests }),
    resetFilters: () => setFilters(DEFAULT_FILTERS),
    select,
    step: useCallback((dir: 1 | -1) => dispatch({ type: 'step', dir }), []),
    setPhoto: useCallback((photo: number) => dispatch({ type: 'photo', photo }), []),
    togglePlay: useCallback(() => dispatch({ type: 'togglePlay' }), []),
    onVideoError: useCallback(() => dispatch({ type: 'videoError' }), []),
  };
}
