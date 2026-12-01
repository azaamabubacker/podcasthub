import type { StudioSet } from '@/types/studio';
import { LOCATIONS } from '@/data/locations';
import { STUDIOS } from '@/data/studios';
import { booking } from '@/lib/booking';
import { formatHours, titleCase } from '@/lib/studios/format';

const nameOf = (slug: string) => STUDIOS.find((s) => s.slug === slug)?.name ?? slug;

export function SetPanel({ set, index, hidden }: { set: StudioSet; index: number; hidden: boolean }) {
  const loc = LOCATIONS[set.locationId];
  const nameId = `set-${set.slug}-name`;
  return (
    <article id={`set-${set.slug}`} aria-labelledby={nameId} hidden={hidden} className="set-panel">
      <p className="mb-2.5 flex items-center gap-2 text-[12.5px] text-text-2">
        <span>{loc.label}</span>
        <span aria-hidden="true" className="size-1 rounded-full bg-line-strong" />
        <span>
          Set {index + 1} of {STUDIOS.length}
        </span>
      </p>
      <h2 id={nameId} className="font-display mb-2.5 text-[30px] leading-none font-bold tracking-[-0.02em] [font-stretch:125%] md:text-[clamp(34px,4.6vw,64px)]">
        {set.name}
      </h2>
      {set.tagline && <p className="mb-3.5 text-[12px] font-semibold tracking-[0.04em] text-primary md:text-[14px]">{titleCase(set.tagline)}</p>}
      <p className={`set-desc mb-4 max-w-[470px] text-[13.5px] leading-relaxed text-text-2 md:text-[15px] ${set.description ? '' : 'italic'}`}>
        {set.description ?? 'Description coming soon.'}
      </p>
      {set.features.length > 0 && (
        <ul className="set-chips mb-4 hidden flex-wrap gap-1.5 md:flex" aria-label="Features">
          {set.features.map((f) => (
            <li key={f} className="chip">
              {f}
            </li>
          ))}
        </ul>
      )}
      <p className="mb-5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] md:text-[13.5px]">
        <span className="inline-flex items-center gap-2">
          <GuestsIcon />
          {set.capacity.label}
        </span>
        <span className="inline-flex items-center gap-2">
          <ClockIcon />
          {loc.hours.map(formatHours).join(', ')}
        </span>
        {set.sharesRoomWith.length > 0 && <span className="text-highlight">Shares a room with {set.sharesRoomWith.map(nameOf).join(', ')}</span>}
      </p>
      <div className="flex flex-wrap gap-2.5">
        <a
          href={booking.setHref(set)}
          target="_blank"
          rel="noopener"
          className="cta flex-1 px-[22px] py-3 md:flex-none"
          aria-label={`Book ${set.name} on booking.podcasthub.ae (opens in new tab)`}
        >
          Book this set <span aria-hidden="true">↗</span>
        </a>
        <button type="button" className="pill px-4" data-details={set.slug}>
          Details
        </button>
      </div>
      <p className="mt-2.5 hidden text-[11.5px] text-text-2 md:block">Opens booking.podcasthub.ae with this set selected.</p>
    </article>
  );
}

function GuestsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-primary stroke-[1.8]">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M16.5 14.6c2.4.3 4 2 4.5 4.6" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-primary stroke-[1.8]">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}
