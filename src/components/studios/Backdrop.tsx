import Image from 'next/image';
import type { StudioSet } from '@/types/studio';
import { HERO_SIZES_DESKTOP, heroSizesMobile } from '@/lib/images';

/** Initial, server-rendered backdrop: the selected set's first photo, preloaded (LCP). */
export function Backdrop({ set }: { set: StudioSet }) {
  const photo = set.images[0];
  return (
    <div className="backdrop" aria-hidden="true">
      <Image
        src={photo.src}
        alt=""
        fill
        preload
        sizes={`(max-width: 759px) and (max-height: 760px) ${heroSizesMobile(true)}, (max-width: 759px) ${heroSizesMobile(false)}, ${HERO_SIZES_DESKTOP}`}
        className="backdrop-img is-on"
      />
    </div>
  );
}
