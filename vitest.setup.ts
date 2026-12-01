import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { createElement } from 'react';
import { supabaseLoader } from '@/lib/images';

afterEach(() => cleanup());

// next/image reads its loader from next.config at build time, which Vitest doesn't load.
// Render a plain <img> through the same Supabase loader the app is configured with.
vi.mock('next/image', () => ({
  default: ({ src, alt, fill: _fill, preload: _preload, sizes, ...rest }: Record<string, unknown>) =>
    createElement('img', { ...rest, alt, sizes, src: supabaseLoader({ src: String(src), width: 1920 }), 'data-fill': _fill ? 'true' : undefined, 'data-preload': _preload ? 'true' : undefined }),
}));

// jsdom has no <dialog> modal support.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom has no PointerEvent; fireEvent.pointer* would otherwise drop clientX/pointerType.
if (typeof window !== 'undefined' && !('PointerEvent' in window)) {
  class PointerEventPolyfill extends MouseEvent {
    pointerId: number;
    pointerType: string;
    isPrimary: boolean;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
      this.pointerType = init.pointerType ?? '';
      this.isPrimary = init.isPrimary ?? true;
    }
  }
  (window as unknown as { PointerEvent: typeof PointerEventPolyfill }).PointerEvent = PointerEventPolyfill;
}
