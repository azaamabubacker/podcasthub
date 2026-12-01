'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { StudioSet } from '@/types/studio';
import { HERO_SIZES_DESKTOP, heroSizesMobile, objectUrl, renderUrl } from '@/lib/images';

const SIZES = `(max-width: 759px) and (max-height: 760px) ${heroSizesMobile(true)}, (max-width: 759px) ${heroSizesMobile(false)}, ${HERO_SIZES_DESKTOP}`;

interface Props {
  set: StudioSet;
  photo: number;
  playing: boolean;
  /** true only for the server-rendered first paint (LCP preload) */
  preloadFirst: boolean;
  onVideoError: () => void;
}

/**
 * Cross-fading full-bleed photo. Only the most recently requested image may become
 * visible (stale loads from fast switching are ignored). Video is created on demand.
 */
export function Backdrop({ set, photo, playing, preloadFirst, onVideoError }: Props) {
  const key = `${set.slug}:${photo}`;
  const src = set.images[photo].src;
  const [shown, setShown] = useState<{ key: string; src: string } | null>(preloadFirst ? { key, src } : null);
  const [failed, setFailed] = useState<string | null>(null);
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const videoReady = playing && readyKey === key;

  // Handlers are re-bound every render, so `key` is always the latest request:
  // a late load from a previous selection can never become visible.
  const onLoad = (k: string, s: string) => {
    if (k === key) setShown({ key: k, src: s });
  };

  const layers = shown && shown.key !== key ? [shown, { key, src }] : [{ key, src }];

  return (
    <div className="backdrop" aria-hidden="true">
      {failed === key ? (
        <div className="backdrop-fallback">
          <span>{set.name}</span>
        </div>
      ) : (
        layers.map((l) => (
          <Image
            key={l.key}
            src={l.src}
            alt=""
            fill
            preload={preloadFirst && l.key === key && shown?.key === key}
            fetchPriority={preloadFirst && l.key === key && shown?.key === key ? 'high' : undefined}
            sizes={SIZES}
            className={`backdrop-img ${shown?.key === l.key && !videoReady ? 'is-on' : ''}`}
            onLoad={() => onLoad(l.key, l.src)}
            onError={() => l.key === key && setFailed(l.key)}
          />
        ))
      )}
      {playing && set.video && (
        <video
          key={`${set.slug}-video`}
          className={`backdrop-img ${videoReady ? 'is-on' : ''}`}
          src={objectUrl(set.video.src)}
          poster={renderUrl(set.images[0].src, 1280)}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onCanPlay={() => setReadyKey(key)}
          onError={onVideoError}
        />
      )}
    </div>
  );
}
