import { describe, expect, it } from 'vitest';
import { STUDIOS } from '@/data/studios';
import { matches } from './filter';

const pick = (f: Parameters<typeof matches>[1]) => STUDIOS.filter((s) => matches(s, f)).map((s) => s.slug);

describe('matches', () => {
  it('keeps every set with no filters', () => {
    expect(pick({ location: 'all', guests: 0 })).toHaveLength(9);
  });
  it('treats "3–4 guests" as sets that hold at least 3', () => {
    expect(pick({ location: 'all', guests: 3 })).toEqual(['aura', 'delegate']);
  });
  it('filters by location', () => {
    expect(pick({ location: 'difc', guests: 0 })).toEqual(['podcasthub-x-dunkin']);
  });
  it('combines filters and can return nothing', () => {
    expect(pick({ location: 'szr', guests: 5 })).toEqual([]);
  });
});
