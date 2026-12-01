'use client';

import { useEffect, useRef } from 'react';
import { STUDIOS } from '@/data/studios';
import { SetThumb } from './SetThumb';

interface Props {
  index: number;
  dimmed: boolean[];
  onSelect: (index: number) => void;
  children?: React.ReactNode; // filters row
}

export function SetStrip({ index, dimmed, onSelect, children }: Props) {
  const list = useRef<HTMLUListElement>(null);

  // Mobile: keep the selected thumbnail inside the horizontally scrolling row.
  useEffect(() => {
    const ul = list.current;
    const item = ul?.children[index] as HTMLElement | undefined;
    if (!ul || !item || ul.scrollWidth <= ul.clientWidth) return;
    const left = ul.scrollLeft + item.getBoundingClientRect().left - ul.getBoundingClientRect().left - 16;
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ul.scrollTo?.({ left, behavior: smooth ? 'smooth' : 'auto' });
  }, [index]);

  return (
    <nav id="sets" aria-label="All studio sets" className="strip" tabIndex={-1}>
      {children}
      <ul ref={list} className="set-list">
        {STUDIOS.map((s, i) => (
          <SetThumb key={s.slug} set={s} index={i} selected={i === index} dim={dimmed[i]} onSelect={onSelect} />
        ))}
      </ul>
    </nav>
  );
}
