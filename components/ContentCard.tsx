'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiPlay, FiPlus, FiCheck } from 'react-icons/fi';
import { isInWatchlist, toggleWatchlist } from '@/lib/watchlist';
import SmartImage from './SmartImage';

export interface Content {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  type: 'movie' | 'series';
  category: string;
  season?: number;
  episode?: number;
  isPublished: boolean;
  createdAt: string;
  /** Play count, where the backend provides one. */
  views?: number;
  /** Agasobanuye (Kinyarwanda translation) or Original. null/undefined = not set. */
  version?: 'original' | 'agasobanuye' | null;
  translator?: string | null;
}

interface Props {
  content: Content;
  progress?: number;
  /** Fill the parent's width (grid layouts) instead of the fixed row width. */
  fluid?: boolean;
}

/** Branded stand-in for missing or broken artwork. */
export function ArtworkPlaceholder({ title }: { title: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(ellipse_at_top,#232836_0%,#11151C_70%)] px-4 text-center">
      <span className="font-bebas text-[#F5AE19]/80 text-xl" style={{ letterSpacing: '0.2em' }}>IWACUFLIX</span>
      <span className="text-[#A8ADB7] text-xs font-medium line-clamp-2">{title}</span>
    </div>
  );
}

export default function ContentCard({ content, progress, fluid }: Props) {
  const [imgErr, setImgErr] = useState(!content.thumbnail);
  const [inList, setInList] = useState(false);

  useEffect(() => {
    setInList(isInWatchlist(content._id));
    const handler = () => setInList(isInWatchlist(content._id));
    window.addEventListener('watchlist-change', handler);
    return () => window.removeEventListener('watchlist-change', handler);
  }, [content._id]);

  const isNew = new Date(content.createdAt).getTime() > Date.now() - 7 * 86400000;

  const handleList = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWatchlist({
      id: content._id, title: content.title, thumbnail: content.thumbnail,
      type: content.type, category: content.category,
    });
    setInList(added);
    window.dispatchEvent(new Event('watchlist-change'));
  };

  const meta = [
    content.type === 'series' ? 'Series' : 'Movie',
    content.type === 'series' && content.season && content.episode ? `S${content.season} · E${content.episode}` : null,
    content.version === 'agasobanuye' ? (content.translator ? `Agasobanuye · ${content.translator}` : 'Agasobanuye') : null,
    content.category,
  ].filter(Boolean).join(' · ');

  return (
    <Link
      href={`/watch/${content._id}`}
      className={`group block flex-shrink-0 card-scale focus-ring rounded-xl snap-start ${
        fluid ? 'w-full' : 'w-[68vw] max-w-[280px] sm:w-60 lg:w-64 2xl:w-72'
      }`}
      aria-label={`${content.title} — ${meta}`}
    >
      <div className="relative aspect-video rounded-xl overflow-hidden bg-[#191D25] ring-1 ring-white/[0.06] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)] group-hover:ring-[#F5AE19]/40 transition-[box-shadow] duration-300">
        {!imgErr ? (
          // Plain <img> (via SmartImage): thumbnails come from arbitrary admin-supplied hosts.
          // Wide art fills the card; tall posters are shown whole over a blurred backdrop.
          <SmartImage
            src={content.thumbnail}
            alt={`${content.title} artwork`}
            imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            onError={() => setImgErr(true)}
          />
        ) : (
          <ArtworkPlaceholder title={content.title} />
        )}

        {/* Readability gradient + hover detail */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute inset-x-0 bottom-0 p-3 hidden md:flex items-end gap-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <span className="w-9 h-9 flex-shrink-0 rounded-full bg-[#F5AE19] text-[#080A0E] flex items-center justify-center shadow-lg">
            <FiPlay size={15} className="ml-0.5" fill="currentColor" aria-hidden="true" />
          </span>
          <p className="text-[0.7rem] text-white/85 leading-snug line-clamp-2">{content.description}</p>
        </div>

        {(isNew || content.version === 'agasobanuye') && (
          <div className="absolute top-2 left-2 flex flex-wrap gap-1 pr-10">
            {isNew && (
              <span className="text-[0.6rem] font-extrabold uppercase tracking-wider bg-[#F5AE19] text-[#080A0E] px-1.5 py-0.5 rounded">
                New
              </span>
            )}
            {content.version === 'agasobanuye' && (
              <span className="text-[0.6rem] font-extrabold uppercase tracking-wider bg-black/75 text-[#F5AE19] ring-1 ring-[#F5AE19]/60 px-1.5 py-0.5 rounded">
                Agasobanuye
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleList}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300
            md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100
            ${inList ? 'bg-[#F5AE19] text-[#080A0E]' : 'bg-black/60 backdrop-blur-sm text-white hover:bg-black/80'}`}
          aria-label={inList ? `Remove ${content.title} from My List` : `Add ${content.title} to My List`}
          title={inList ? 'Remove from My List' : 'Add to My List'}
        >
          {inList ? <FiCheck size={14} /> : <FiPlus size={14} />}
        </button>

        {progress !== undefined && progress > 0 && progress < 98 && (
          <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15" aria-label={`${Math.round(progress)}% watched`}>
            <div className="h-full bg-[#F5AE19]" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      <div className="mt-3 px-0.5">
        <p className="text-white text-sm font-semibold truncate group-hover:text-[#F5AE19] transition-colors">{content.title}</p>
        <p className="text-[#A8ADB7] text-xs mt-1 truncate">{meta}</p>
      </div>
    </Link>
  );
}
