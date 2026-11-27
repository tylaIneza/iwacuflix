'use client';
import { useEffect, useState } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiX, FiPlay } from 'react-icons/fi';
import SmartImage, { WIDE_RATIO } from '@/components/SmartImage';
import { adviseImage, formatBytes } from '@/lib/imageTools';

export interface UploadInfo {
  originalBytes: number;
  finalBytes: number;
  resized: boolean;
}

interface Props {
  src: string;
  title?: string;
  info?: UploadInfo | null;
  onRemove?: () => void;
}

/** Shows how a thumbnail will look on the site: as a card and in the homepage banner. */
export default function ThumbnailPreview({ src, title, info, onRemove }: Props) {
  const [dims, setDims]   = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => { setDims(null); setError(false); }, [src]);

  if (error) {
    return (
      <div className="flex items-start gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2.5">
        <FiAlertTriangle className="mt-0.5 flex-shrink-0" />
        This image could not be loaded. Check the URL or upload the file again.
      </div>
    );
  }

  const ratio  = dims ? dims.w / dims.h : null;
  const poster = ratio !== null && ratio < WIDE_RATIO;
  const advice = dims ? adviseImage(dims.w, dims.h) : null;
  const name   = title?.trim() || 'Your title';

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#0B0E13] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-gray-300 text-xs font-semibold uppercase tracking-wide">How it will look</p>
        {onRemove && (
          <button type="button" onClick={onRemove} className="flex items-center gap-1 text-[#7d838f] hover:text-white text-xs">
            <FiX size={13} /> Remove
          </button>
        )}
      </div>

      <div className="grid sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] gap-4 items-start">
        {/* Card */}
        <div>
          <p className="text-[#7d838f] text-[11px] mb-1.5">Movie card</p>
          <div className="relative aspect-video rounded-xl overflow-hidden bg-[#191D25] ring-1 ring-white/10">
            <SmartImage
              src={src}
              alt="Card preview"
              loading="eager"
              onError={() => setError(true)}
            />
            {/* Hidden probe to read the natural size */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="hidden" onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          </div>
          <p className="text-white text-sm font-semibold mt-2 truncate">{name}</p>
        </div>

        {/* Homepage banner (desktop) */}
        <div>
          <p className="text-[#7d838f] text-[11px] mb-1.5">Homepage banner (desktop)</p>
          <div className="relative aspect-[16/8] rounded-xl overflow-hidden bg-[#080A0E] ring-1 ring-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src} alt=""
              className={`absolute inset-0 w-full h-full object-cover ${poster ? 'scale-110 blur-xl brightness-[0.55]' : 'object-[70%_center]'}`}
            />
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="" className="absolute right-[8%] top-1/2 -translate-y-[46%] h-[66%] w-auto max-w-[34%] object-contain rounded-md shadow-2xl" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#080A0E] via-[#080A0E]/55 to-transparent" />
            <div className="absolute left-[5%] bottom-[14%] max-w-[55%]">
              <p className="font-bebas text-white text-lg sm:text-2xl leading-none tracking-wide">STORIES BEYOND BORDERS</p>
              <p className="text-white text-[10px] sm:text-xs font-bold mt-1.5 truncate">{name}</p>
              <span className="inline-flex items-center gap-1 mt-2 bg-[#F5AE19] text-black text-[8px] sm:text-[10px] font-extrabold px-2 py-1 rounded">
                <FiPlay size={9} fill="currentColor" /> WATCH FREE
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Details + advice */}
      {dims && advice && (
        <div className="space-y-2 text-xs">
          <p className="text-[#A8ADB7]">
            {dims.w}×{dims.h}px · {advice.orientation}
            {poster && ' — shown in full with a blurred background, nothing cropped'}
            {info && (info.resized
              ? ` · optimised ${formatBytes(info.originalBytes)} → ${formatBytes(info.finalBytes)}`
              : ` · ${formatBytes(info.finalBytes)}`)}
          </p>
          {advice.warnings.length === 0 ? (
            <p className="flex items-center gap-1.5 text-green-400"><FiCheckCircle size={13} /> Good quality for all screen sizes.</p>
          ) : (
            advice.warnings.map((w) => (
              <p key={w} className="flex items-start gap-1.5 text-amber-400"><FiAlertTriangle size={13} className="mt-0.5 flex-shrink-0" /> {w}</p>
            ))
          )}
        </div>
      )}
    </div>
  );
}
