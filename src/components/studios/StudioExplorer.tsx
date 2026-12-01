'use client';

import { useEffect, type ReactNode } from 'react';
import { STUDIOS } from '@/data/studios';
import { useStudioState } from '@/hooks/useStudioState';
import { Backdrop } from './Backdrop';
import { MediaControls } from './MediaControls';
import { SetStrip } from './SetStrip';
import { Filters } from './Filters';

interface Props {
  initialIndex: number;
  header: ReactNode;
  panels: ReactNode[];
}

export function StudioExplorer({ initialIndex, header, panels }: Props) {
  const st = useStudioState(initialIndex);
  const set = STUDIOS[st.index];

  // ← / → change photo, except inside the strip, dialogs or form fields.
  const { step } = st;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('#sets, dialog, input, textarea, select, [role="group"][aria-label^="Filter"]')) return;
      step(e.key === 'ArrowRight' ? 1 : -1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step]);

  return (
    <div className="app-shell">
      <Backdrop set={set} photo={st.photo} playing={st.playing} preloadFirst={st.index === initialIndex && st.photo === 0} onVideoError={st.onVideoError} />
      {header}
      <main id="main" className="stage">
        <h1 className="sr-only">PodcastHub studios in Dubai</h1>
        <div className="info">
          {panels.map((p, i) => (
            <div key={STUDIOS[i].slug} hidden={i !== st.index}>
              {p}
            </div>
          ))}
        </div>
        <MediaControls
          count={set.images.length}
          photo={st.photo}
          playing={st.playing}
          hasVideo={!!set.video}
          onStep={st.step}
          onPhoto={st.setPhoto}
          onTogglePlay={st.togglePlay}
        />
        <p role="status" className="sr-only-status">
          {st.videoError ? 'Video unavailable' : ''}
        </p>
        <p className="sr-only" aria-live="polite">
          {`${set.name} selected`}
        </p>
      </main>
      <SetStrip index={st.index} dimmed={st.matched.map((m) => !m)} onSelect={st.select}>
        <Filters
          filters={st.filters}
          matchCount={st.matched.filter(Boolean).length}
          total={STUDIOS.length}
          onLocation={st.setLocation}
          onGuests={st.setGuests}
          onReset={st.resetFilters}
        />
      </SetStrip>
    </div>
  );
}
