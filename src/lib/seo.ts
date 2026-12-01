import type { Metadata } from 'next';
import type { StudioSet } from '@/types/studio';
import { LOCATIONS } from '@/data/locations';
import { STUDIOS } from '@/data/studios';
import { renderUrl } from './images';

const SITE = 'https://podcasthub.ae';
const INDEX_DESCRIPTION =
  'Explore 9 podcast and video studio sets across S Tower Dubai Media City, Sky Tower DIFC and Studio Republik on Sheikh Zayed Road. Compare capacity, see photos and book online.';

export function buildMetadata(set: StudioSet | null): Metadata {
  const subject = set ?? STUDIOS[0];
  // The first set (View) is what /studios shows, so /studios/view canonicalises there.
  const path = set && set.slug !== STUDIOS[0].slug ? `/studios/${set.slug}` : '/studios';
  const title = set ? `${set.name} — ${LOCATIONS[set.locationId].label} | PodcastHub Studios` : 'Podcast Studios in Dubai — 9 Sets | PodcastHub';
  const description = set?.description ?? INDEX_DESCRIPTION;
  const image = { url: renderUrl(subject.images[0].src, 1200), width: 1200, height: 675, alt: subject.images[0].alt };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: 'PodcastHub', locale: 'en_AE', url: path, title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

const DAY = { 'Mon–Sat': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] } as Record<string, string[]>;

export function buildJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ItemList',
        name: 'PodcastHub studio sets in Dubai',
        itemListElement: STUDIOS.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE}/studios/${s.slug}`,
          name: s.name,
          ...(s.description ? { description: s.description } : {}),
        })),
      },
      ...Object.values(LOCATIONS).map((l) => ({
        '@type': 'LocalBusiness',
        name: `PodcastHub — ${l.label}`,
        address: { '@type': 'PostalAddress', streetAddress: l.address, addressLocality: 'Dubai', addressCountry: 'AE' },
        openingHoursSpecification: l.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAY[h.days] ?? [], opens: h.opens, closes: h.closes })),
      })),
    ],
  };
}

/** JSON for an inline <script type="application/ld+json">, with "<" escaped so it can't end the tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
