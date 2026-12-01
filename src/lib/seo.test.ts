import { describe, expect, it } from 'vitest';
import { STUDIOS } from '@/data/studios';
import { buildJsonLd, buildMetadata, jsonLdScript } from './seo';

describe('buildMetadata', () => {
  it('describes the studios index with a canonical /studios URL', () => {
    const m = buildMetadata(null);
    expect(m.title).toBe('Podcast Studios in Dubai — 9 Sets | PodcastHub');
    expect(m.alternates?.canonical).toBe('/studios');
  });
  it('gives each set its own title, canonical and OG image', () => {
    const study = STUDIOS.find((s) => s.slug === 'the-study')!;
    const m = buildMetadata(study);
    expect(m.title).toBe('The Study — Studio Republik, SZR | PodcastHub Studios');
    expect(m.alternates?.canonical).toBe('/studios/the-study');
    expect(JSON.stringify(m.openGraph)).toContain('studio-republik/the-study/01.jpg');
  });
});

describe('buildJsonLd', () => {
  it('lists all 9 sets and 3 locations without prices', () => {
    const ld = buildJsonLd();
    const list = ld['@graph'].find((n) => n['@type'] === 'ItemList') as { itemListElement: unknown[] };
    expect(list.itemListElement).toHaveLength(9);
    expect(ld['@graph'].filter((n: { '@type': string }) => n['@type'] === 'LocalBusiness')).toHaveLength(3);
    expect(JSON.stringify(ld)).not.toMatch(/price|AED/i);
  });
});

describe('jsonLdScript', () => {
  it('escapes "<" so data can never close the script tag', () => {
    const out = jsonLdScript({ a: '</script>' });
    expect(out).toContain('\\u003c/script>');
    expect(out).not.toContain('</script>');
  });
});

describe('View canonical', () => {
  it('canonicalises /studios/view to /studios (same content)', () => {
    expect(buildMetadata(STUDIOS[0]).alternates?.canonical).toBe('/studios');
  });
});
