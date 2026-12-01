import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { STUDIOS } from '@/data/studios';
import { booking } from './index';

const inventory: { studios: { id: string; booking: { url: string } }[] } = JSON.parse(readFileSync('docs/phase-1/studios.json', 'utf8'));

describe('external booking provider', () => {
  it.each(STUDIOS.map((s) => [s.name, s]))('links %s to its verified booking URL', (_n, set) => {
    const verified = inventory.studios.find((i) => i.id === set.id)!.booking.url;
    expect(booking.setHref(set)).toBe(verified);
  });
  it('links the global CTA to the booking home and opens a new tab', () => {
    expect(booking.homeHref()).toBe('https://booking.podcasthub.ae/');
    expect(booking.opensInNewTab).toBe(true);
  });
});
