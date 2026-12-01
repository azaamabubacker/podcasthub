'use client';

import { useEffect, useRef } from 'react';
import type { StudioSet } from '@/types/studio';
import { titleCase } from '@/lib/studios/format';

/** Native modal <dialog>: focus is trapped by the browser; Escape fires `cancel`. */
export function DetailsDialog({ set, onClose }: { set: StudioSet; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const titleId = `details-${set.slug}-title`;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="details-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className="font-display mb-1.5 text-[26px] font-bold [font-stretch:125%]">
        {set.name}
      </h2>
      {set.tagline && <p className="text-[14px] font-semibold text-primary">{titleCase(set.tagline)}</p>}
      <p className={`my-4 text-[14.5px] leading-relaxed text-text-2 ${set.description ? '' : 'italic'}`}>{set.description ?? 'Description coming soon.'}</p>
      {set.features.length > 0 && (
        <ul className="mb-5 flex flex-wrap gap-1.5" aria-label="Features">
          {set.features.map((f) => (
            <li key={f} className="chip">
              {f}
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="pill" onClick={onClose}>
        Close
      </button>
    </dialog>
  );
}
