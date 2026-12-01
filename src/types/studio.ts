export type LocationId = 'media-city' | 'difc' | 'szr';

export interface OpeningHours {
  days: string;
  opens: string; // 24h "HH:MM"
  closes: string;
}

export interface Location {
  id: LocationId;
  label: string;
  shortName: string;
  address: string;
  hours: OpeningHours[];
}

export interface StudioImage {
  /** Supabase storage object path, e.g. "setup-images/view-1.jpg" */
  src: string;
  alt: string;
  width: 1440;
  height: 810;
}

export interface StudioSet {
  /** Booking platform setup id (uuid) */
  id: string;
  slug: string;
  name: string;
  locationId: LocationId;
  venue: string;
  capacity: { max: number; label: string };
  tagline: string | null;
  description: string | null;
  features: string[];
  images: StudioImage[];
  video: { src: string } | null;
  /** Slugs of sets in the same physical room (booking-site grouping) */
  sharesRoomWith: string[];
}
