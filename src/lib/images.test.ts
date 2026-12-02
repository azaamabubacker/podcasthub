import { describe, expect, it } from 'vitest';
import { HERO_SIZES_DESKTOP, heroSizesMobile, renderUrl, supabaseLoader } from './images';

const BASE = 'https://rzquckrxhsmgpddzokzj.supabase.co/storage/v1/render/image/public/';

describe('renderUrl', () => {
  it('builds a 16:9 cover crop on the Supabase render endpoint', () => {
    expect(renderUrl('setup-images/view-1.jpg', 1920)).toBe(`${BASE}setup-images/view-1.jpg?width=1920&height=1080&quality=82&resize=cover`);
    expect(renderUrl('setup-images/view-1.jpg', 828)).toBe(`${BASE}setup-images/view-1.jpg?width=828&height=466&quality=82&resize=cover`);
  });
  it('never forces the original format (keeps WebP negotiation)', () => {
    expect(renderUrl('a.jpg', 640)).not.toContain('format=');
  });
});

describe('supabaseLoader', () => {
  it('adapts next/image loader params and honours quality', () => {
    expect(supabaseLoader({ src: 'setup-images/view-1.jpg', width: 640 })).toBe(`${BASE}setup-images/view-1.jpg?width=640&height=360&quality=82&resize=cover`);
    expect(supabaseLoader({ src: 'x.jpg', width: 640, quality: 60 })).toContain('quality=60');
  });
});

describe('hero sizes', () => {
  it('requests enough pixels to cover the crop', () => {
    // Plain media conditions + vh: WebKit ignores max()/dvh inside `sizes` (Phase 4 finding).
    expect(HERO_SIZES_DESKTOP).toBe('(min-aspect-ratio: 16/9) 100vw, 178vh');
    expect(heroSizesMobile(false)).toBe('82vh');
    expect(heroSizesMobile(true)).toBe('72vh');
  });
});
