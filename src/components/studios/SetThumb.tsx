'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { StudioSet } from '@/types/studio';
import { LOCATIONS } from '@/data/locations';

interface Props {
  set: StudioSet;
  index: number;
  selected: boolean;
  dim: boolean;
  onSelect: (index: number) => void;
}

export function SetThumb({ set, index, selected, dim, onSelect }: Props) {
  const loc = LOCATIONS[set.locationId];
  const [failed, setFailed] = useState(false);
  return (
    <li className="set-item">
      <Link
        href={index === 0 ? '/studios' : `/studios/${set.slug}`}
        scroll={false}
        prefetch={false}
        className="set-thumb"
        aria-current={selected ? 'true' : undefined}
        data-dim={dim ? 'true' : undefined}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          onSelect(index);
        }}
      >
        <span className="set-thumb-img">
          {failed ? (
            <span className="set-thumb-fallback" aria-hidden="true">
              {set.name}
            </span>
          ) : (
            <Image src={set.images[0].src} alt="" fill sizes="(max-width: 759px) 34vw, 12vw" loading={index < 5 ? 'eager' : 'lazy'} onError={() => setFailed(true)} />
          )}
        </span>
        <span className="set-thumb-name">
          {set.name}
          <span className="sr-only">{`, ${loc.label}, ${set.capacity.label}`}</span>
        </span>
        <span className="set-thumb-meta" aria-hidden="true">
          {loc.shortName} · {set.capacity.label.replace(/ guests?$/, '')}
        </span>
      </Link>
    </li>
  );
}
