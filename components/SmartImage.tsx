'use client';
import { useState } from 'react';

/** Images narrower than this (width / height) are treated as posters, not banners. */
export const WIDE_RATIO = 1.45;

interface Props {
  src: string;
  alt: string;
  /** Extra classes for the foreground image (e.g. hover zoom). */
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  onError?: () => void;
  /** Reports the image's natural width / height once it has loaded. */
  onRatio?: (ratio: number) => void;
}

/**
 * Fills a sized, `position: relative` box with artwork of any shape.
 * - Wide images (banners/stills) cover the box, as before.
 * - Tall or square images (posters) are shown in full, centred over a
 *   blurred, darkened copy of themselves, so nothing important is cropped.
 * Both layers use the same URL, so the browser downloads it once.
 */
export default function SmartImage({ src, alt, imgClassName = '', loading = 'lazy', priority, onError, onRatio }: Props) {
  const [ratio, setRatio] = useState<number | null>(null);
  const poster = ratio !== null && ratio < WIDE_RATIO;

  const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    if (w && h) { setRatio(w / h); onRatio?.(w / h); }
  };

  return (
    <>
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl brightness-[0.45] saturate-150"
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : loading}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        onLoad={onLoad}
        onError={onError}
        className={`absolute inset-0 w-full h-full ${poster ? 'object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.6)]' : 'object-cover'} ${imgClassName}`}
      />
    </>
  );
}
