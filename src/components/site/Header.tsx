import Link from 'next/link';
import { booking } from '@/lib/booking';

const NAV = [
  { label: 'Studios', href: '/studios', current: true },
  { label: 'Services', href: 'https://podcasthub.ae/services' },
  { label: 'Locations', href: 'https://podcasthub.ae/location' },
  { label: 'Blog', href: 'https://podcasthub.ae/blog' },
];

export function Header() {
  return (
    <header className="flex items-center gap-3 px-4 py-3 md:gap-6 md:px-[clamp(16px,4vw,48px)] md:py-4">
      <Link href="/studios" prefetch={false} className="font-display text-[18px] font-bold tracking-[-0.02em] [font-stretch:125%]" aria-label="PodcastHub studios home">
        Podcast<span className="text-primary">Hub</span>
      </Link>
      <nav aria-label="Main" className="hidden gap-5 text-[13.5px] text-text-2 md:flex">
        {NAV.map((n) =>
          n.current ? (
            <Link key={n.label} href={n.href} prefetch={false} aria-current="page" className="text-text">
              {n.label}
            </Link>
          ) : (
            <a key={n.label} href={n.href} className="hover:text-text">
              {n.label}
            </a>
          ),
        )}
      </nav>
      <span className="ml-auto" />
      <a href="https://podcasthub.ae/ar" lang="ar" className="pill">
        عربي
      </a>
      <a href={booking.homeHref()} target="_blank" rel="noopener" className="cta px-[18px] py-[9px]">
        Book Now<span className="sr-only"> (opens booking.podcasthub.ae in a new tab)</span>
      </a>
    </header>
  );
}
