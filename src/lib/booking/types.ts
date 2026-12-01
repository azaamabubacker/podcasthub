import type { StudioSet } from '@/types/studio';

/** Phase 6 replaces the implementation behind this interface, not the UI. */
export interface BookingProvider {
  setHref(set: StudioSet): string;
  homeHref(): string;
  opensInNewTab: boolean;
}
