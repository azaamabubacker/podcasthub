import type { BookingProvider } from './types';

const ORIGIN = 'https://booking.podcasthub.ae';

/** Current production booking platform (verified links, docs/phase-1/inventory.md). */
export const externalBooking: BookingProvider = {
  setHref: (set) => `${ORIGIN}/set?setup=${set.id}`,
  homeHref: () => `${ORIGIN}/`,
  opensInNewTab: true,
};
