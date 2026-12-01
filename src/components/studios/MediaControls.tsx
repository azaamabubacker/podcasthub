'use client';

interface Props {
  count: number;
  photo: number;
  playing: boolean;
  hasVideo: boolean;
  onStep: (dir: 1 | -1) => void;
  onPhoto: (i: number) => void;
  onTogglePlay: () => void;
}

export function MediaControls({ count, photo, playing, hasVideo, onStep, onPhoto, onTogglePlay }: Props) {
  return (
    <div className="media-controls" role="group" aria-label="Photos of the selected set">
      <button type="button" className="round-btn" aria-label="Previous photo" onClick={() => onStep(-1)}>
        <span aria-hidden="true">‹</span>
      </button>
      <div className="dots">
        {Array.from({ length: count }, (_, i) => (
          <button key={i} type="button" aria-label={`Photo ${i + 1} of ${count}`} aria-current={i === photo} className="dot" onClick={() => onPhoto(i)} />
        ))}
      </div>
      <button type="button" className="round-btn" aria-label="Next photo" onClick={() => onStep(1)}>
        <span aria-hidden="true">›</span>
      </button>
      {hasVideo && (
        <button type="button" className="pill" aria-pressed={playing} onClick={onTogglePlay}>
          {playing ? 'Pause video' : 'Play video'}
        </button>
      )}
    </div>
  );
}
