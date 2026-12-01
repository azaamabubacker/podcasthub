import type { Location, LocationId } from '@/types/studio';

// Addresses: public Supabase /setups payload (docs/phase-1/studios.json).
// Hours: booking.podcasthub.ae footer, verified 2026-12-01 (Sunday closed).
export const LOCATIONS: Record<LocationId, Location> = {
  'media-city': {
    id: 'media-city',
    label: 'S Tower, Media City',
    shortName: 'Media City',
    address: 'S Tower (Sobha Tower), Dubai Media City, Dubai, UAE',
    hours: [{ days: 'Mon–Sat', opens: '10:00', closes: '22:00' }],
  },
  difc: {
    id: 'difc',
    label: 'Sky Tower, DIFC',
    shortName: 'DIFC',
    address: 'Sky Tower, DIFC, Dubai, UAE',
    hours: [{ days: 'Mon–Sat', opens: '11:00', closes: '20:00' }],
  },
  szr: {
    id: 'szr',
    label: 'Studio Republik, SZR',
    shortName: 'SZR',
    address: 'Exit 41, Eiffel Building 1, Sheikh Zayed Road, Umm Al Sheif, Dubai, UAE',
    hours: [{ days: 'Mon–Sat', opens: '11:00', closes: '20:00' }],
  },
};
