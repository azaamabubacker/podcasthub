'use client';

import { useRef } from 'react';

/**
 * Horizontal swipe detection for touch/pen pointers only. Clearly horizontal
 * gestures (|dx| ≥ threshold and |dx| > 1.5·|dy|) fire; vertical drags are left to
 * the browser (pair with `touch-action: pan-y`). Gestures starting on a control are ignored.
 */
export function useSwipe(onSwipe: (dir: 1 | -1) => void, { threshold = 40 }: { threshold?: number } = {}) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  return {
    onPointerDown(e: React.PointerEvent) {
      if (e.pointerType === 'mouse') return;
      if ((e.target as HTMLElement).closest('button, a')) return;
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    onPointerUp(e: React.PointerEvent) {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== e.pointerId) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) >= threshold && Math.abs(dx) > 1.5 * Math.abs(dy)) onSwipe(dx < 0 ? 1 : -1);
    },
    onPointerCancel() {
      start.current = null;
    },
  };
}
