import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { STUDIOS } from './studios';
import { LOCATIONS } from './locations';

type Inv = { studios: { id: string; name: string; capacity: { max: number; label: string }; features: string[]; tagline: string | null; description: string | null; media: { video: string; images: string[] } }[] };
const inventory: Inv = JSON.parse(readFileSync('docs/phase-1/studios.json', 'utf8'));
const objectPath = (url: string) => url.split('/object/public/')[1];

describe('STUDIOS', () => {
  it('contains the 9 verified sets in API sort order', () => {
    expect(STUDIOS.map((s) => s.slug)).toEqual(['view', 'aura', 'delegate', 'the-lounge', 'podcasthub-x-dunkin', 'the-boardroom', 'amber', 'the-study', 'inner-space']);
  });

  it.each(inventory.studios.map((s) => [s.name, s]))('%s matches the Phase 1 inventory verbatim', (_name, inv) => {
    const set = STUDIOS.find((s) => s.id === inv.id)!;
    expect(set).toBeDefined();
    expect(set.name).toBe(inv.name);
    expect(set.capacity).toEqual({ max: inv.capacity.max, label: inv.capacity.label });
    expect(set.features).toEqual(inv.features);
    expect(set.tagline).toBe(inv.tagline);
    expect(set.description).toBe(inv.description);
    expect(set.images.map((i) => i.src)).toEqual(inv.media.images.map(objectPath));
    expect(set.video?.src).toBe(objectPath(inv.media.video));
  });

  it('has no invented copy for PodcastHub x Dunkin', () => {
    const d = STUDIOS.find((s) => s.slug === 'podcasthub-x-dunkin')!;
    expect(d.tagline).toBeNull();
    expect(d.description).toBeNull();
    expect(d.features).toEqual([]);
  });

  it('records shared rooms both ways and nowhere else', () => {
    const shares = Object.fromEntries(STUDIOS.map((s) => [s.slug, s.sharesRoomWith]));
    expect(shares).toEqual({ view: [], aura: ['amber'], delegate: ['inner-space'], 'the-lounge': [], 'podcasthub-x-dunkin': [], 'the-boardroom': [], amber: ['aura'], 'the-study': [], 'inner-space': ['delegate'] });
  });

  it('gives every image a descriptive alt and source dimensions', () => {
    const view = STUDIOS[0];
    expect(view.images[1]).toMatchObject({ alt: 'View, S Tower, Media City, photo 2', width: 1440, height: 810 });
  });
});

describe('LOCATIONS', () => {
  it('uses the hours published on booking.podcasthub.ae', () => {
    expect(LOCATIONS['media-city'].hours[0]).toEqual({ days: 'Mon–Sat', opens: '10:00', closes: '22:00' });
    expect(LOCATIONS.difc.hours[0]).toEqual({ days: 'Mon–Sat', opens: '11:00', closes: '20:00' });
    expect(LOCATIONS.szr.hours[0]).toEqual({ days: 'Mon–Sat', opens: '11:00', closes: '20:00' });
  });

  it('maps every set to a known location', () => {
    expect(STUDIOS.filter((s) => s.locationId === 'media-city').map((s) => s.slug)).toEqual(['view', 'aura', 'delegate', 'amber', 'inner-space']);
    expect(STUDIOS.filter((s) => s.locationId === 'szr').map((s) => s.slug)).toEqual(['the-lounge', 'the-boardroom', 'the-study']);
  });
});
