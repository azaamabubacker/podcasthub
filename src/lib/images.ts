// Supabase Storage image transformation. The endpoint negotiates WebP from the
// browser's Accept header, so never pass `format=origin` (spec §12).
const RENDER_BASE = 'https://rzquckrxhsmgpddzokzj.supabase.co/storage/v1/render/image/public/';
const DEFAULT_QUALITY = 82;

export function renderUrl(path: string, width: number, quality = DEFAULT_QUALITY): string {
  const height = Math.round((width * 9) / 16);
  return `${RENDER_BASE}${path}?width=${width}&height=${height}&quality=${quality}&resize=cover`;
}

/** next/image custom loader (default export is what next.config `loaderFile` uses). */
export function supabaseLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  return renderUrl(src, width, quality ?? DEFAULT_QUALITY);
}
export default supabaseLoader;

/**
 * Backdrop must cover the viewport with a 16:9 source: width ≥ max(vw, vh·16/9).
 * Expressed with a media condition and vh because WebKit ignores max()/dvh in `sizes`.
 */
export const HERO_SIZES_DESKTOP = '(min-aspect-ratio: 16/9) 100vw, 178vh';
/** Mobile band is 46dvh (40dvh on short screens) tall → width = band·16/9. */
export function heroSizesMobile(short: boolean): string {
  return short ? '72vh' : '82vh';
}

const OBJECT_BASE = 'https://rzquckrxhsmgpddzokzj.supabase.co/storage/v1/object/public/';
/** Direct (untransformed) storage URL — used for video files. */
export function objectUrl(path: string): string {
  return `${OBJECT_BASE}${path}`;
}
