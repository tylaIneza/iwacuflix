'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Content } from './ContentCard';
import { isInWatchlist, toggleWatchlist } from '@/lib/watchlist';
import { WIDE_RATIO } from './SmartImage';
import { FiPlay, FiPlus, FiCheck, FiChevronLeft, FiChevronRight, FiInfo, FiPause } from 'react-icons/fi';

const ROTATE_MS = 8000;

// Defaults. The live text is edited in Admin → Homepage and passed in as props.
const HEADLINE = 'Stories Beyond Borders';
const INTRO =
  'Discover unforgettable African stories, powerful performances, and global entertainment — all in one place.';

/**
 * Cinematic hero. `items` are real published titles chosen by the page;
 * with none, it renders a designed brand state (no fake movies).
 */
export default function HeroBanner({ items, headline = HEADLINE, intro = INTRO }: { items: Content[]; headline?: string; intro?: string }) {
  const featured = items.slice(0, 5);
  const count    = featured.length;

  const [idx,      setIdx]      = useState(0);
  const [mounted,  setMounted]  = useState<Set<number>>(() => new Set([0]));
  const [hovering, setHovering] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduced,  setReduced]  = useState(false);
  const [inList,   setInList]   = useState(false);
  const [broken,   setBroken]   = useState<Set<number>>(() => new Set());
  // Natural width/height of each slide's artwork, to tell posters from banners.
  const [ratios,   setRatios]   = useState<Record<number, number>>({});
  const isPoster = (i: number) => ratios[i] !== undefined && ratios[i] < WIDE_RATIO;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const go = useCallback((next: number) => {
    if (!count) return;
    const n = (next + count) % count;
    setIdx(n);
    // Mount the shown slide and pre-mount the following one so cross-fades never flash.
    setMounted((m) => new Set(m).add(n).add((n + 1) % count));
  }, [count]);

  useEffect(() => { if (count > 1) setMounted((m) => new Set(m).add(1)); }, [count]);

  const autoplay = count > 1 && !hovering && !userPaused && !reduced;
  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => {
      if (document.visibilityState === 'visible') go(idx + 1);
    }, ROTATE_MS);
    return () => clearTimeout(t);
  }, [autoplay, idx, go]);

  const item = featured[idx];

  useEffect(() => {
    if (!item) return;
    setInList(isInWatchlist(item._id));
    const sync = () => setInList(isInWatchlist(item._id));
    window.addEventListener('watchlist-change', sync);
    return () => window.removeEventListener('watchlist-change', sync);
  }, [item]);

  const handleList = () => {
    if (!item) return;
    const added = toggleWatchlist({
      id: item._id, title: item.title, thumbnail: item.thumbnail,
      type: item.type, category: item.category,
    });
    setInList(added);
    window.dispatchEvent(new Event('watchlist-change'));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === 'ArrowRight') go(idx + 1);
    if (e.key === 'ArrowLeft')  go(idx - 1);
  };

  return (
    <section
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      aria-label="Featured on Iwacuflix"
      className="relative isolate min-h-[clamp(600px,86svh,940px)] w-full overflow-hidden bg-[#080A0E] select-none"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
      onKeyDown={onKeyDown}
    >
      {/* ── Artwork ─────────────────────────────── */}
      {count > 0 ? (
        featured.map((f, i) =>
          mounted.has(i) && !broken.has(i) ? (
            <div key={f._id} aria-hidden="true" className={`hero-slide absolute inset-0 -z-10 ${i === idx ? 'opacity-100' : 'opacity-0'}`}>
              {/* Backdrop. Posters are blurred on large screens, where they are also shown whole (below). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={f.thumbnail}
                alt=""
                fetchPriority={i === 0 ? 'high' : 'low'}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                  if (w && h) setRatios((r) => ({ ...r, [i]: w / h }));
                }}
                onError={() => setBroken((b) => new Set(b).add(i))}
                className={`absolute inset-0 w-full h-full object-cover ${
                  isPoster(i) ? 'object-[center_20%] lg:scale-110 lg:blur-2xl lg:brightness-[0.55]' : 'object-[70%_center]'
                }`}
              />
            </div>
          ) : null
        )
      ) : null}

      {/* Fallback backdrop (no content or broken artwork) */}
      {(count === 0 || broken.has(idx)) && (
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_70%_at_75%_35%,rgba(245,174,25,0.18),transparent_60%),radial-gradient(ellipse_60%_60%_at_20%_80%,rgba(217,154,19,0.08),transparent_60%),linear-gradient(180deg,#11151C,#080A0E)]" />
      )}

      {/* Tall posters: shown in full beside the copy on large screens */}
      {item && isPoster(idx) && !broken.has(idx) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`poster-${item._id}`}
          src={item.thumbnail}
          alt={`${item.title} poster`}
          decoding="async"
          className="hidden lg:block absolute z-0 right-[7%] xl:right-[10%] top-1/2 -translate-y-[46%] h-[64%] w-auto max-w-[34%] object-contain rounded-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 animate-[heroPosterIn_0.7s_ease_both]"
        />
      )}

      {/* Readability overlays */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#080A0E] via-[#080A0E]/80 md:via-[#080A0E]/55 to-[#080A0E]/10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#080A0E] via-[#080A0E]/20 to-[#080A0E]/40" />

      {/* ── Copy ─────────────────────────────────── */}
      <div className="relative min-h-[clamp(600px,86svh,940px)] max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 flex flex-col justify-end pb-24 md:pb-28 pt-28">
        <div className="max-w-2xl">
          <h1 className="font-bebas text-white text-[3.1rem] leading-[0.92] sm:text-7xl lg:text-[5.75rem]" style={{ letterSpacing: '0.03em' }}>
            {headline}
          </h1>
          <p className="mt-4 text-[#D5D8DE] text-[0.95rem] md:text-lg leading-relaxed max-w-xl">{intro}</p>

          {item ? (
            <div key={item._id} className="mt-7 md:mt-9 pl-4 border-l-2 border-[#F5AE19] fade-up" aria-live={autoplay ? 'off' : 'polite'}>
              <p className="eyebrow">
                Featured {item.type === 'series' ? 'series' : 'movie'}
                <span className="text-[#A8ADB7] tracking-[0.15em]"> · {item.category}</span>
              </p>
              <h2 className="mt-2 text-white text-2xl md:text-[2rem] font-extrabold leading-tight line-clamp-2">{item.title}</h2>
              <p className="mt-2 text-[#A8ADB7] text-sm leading-relaxed line-clamp-2 max-w-xl">{item.description}</p>
            </div>
          ) : (
            <p className="mt-7 pl-4 border-l-2 border-[#F5AE19] text-[#A8ADB7] text-sm max-w-md">
              Our catalog is being prepared. New films and series will appear here as soon as they are published.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {item ? (
              <>
                <Link href={`/watch/${item._id}`} className="btn-gold">
                  <FiPlay size={17} fill="currentColor" aria-hidden="true" /> Watch Free
                </Link>
                <Link href={`/watch/${item._id}#details`} className="btn-ghost">
                  <FiInfo size={17} aria-hidden="true" /> More Details
                </Link>
                <button
                  type="button"
                  onClick={handleList}
                  className="btn-ghost !px-0 w-12"
                  aria-label={inList ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
                  title={inList ? 'In My List' : 'Add to My List'}
                >
                  {inList ? <FiCheck size={18} className="text-[#F5AE19]" /> : <FiPlus size={18} />}
                </button>
              </>
            ) : (
              <>
                <Link href="/about-us" className="btn-gold">Discover Iwacuflix</Link>
                <Link href="/#creators" className="btn-ghost">Become a Creator</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Carousel controls ───────────────────── */}
      {count > 1 && (
        <div className="absolute bottom-7 md:bottom-9 inset-x-0">
          <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="group" aria-label="Choose featured title">
              {featured.map((f, i) => (
                <button
                  key={f._id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show ${f.title} (${i + 1} of ${count})`}
                  aria-current={i === idx ? 'true' : undefined}
                  className="py-3 group/dot"
                >
                  <span className={`block h-[3px] rounded-full transition-all duration-500 ${
                    i === idx ? 'w-10 bg-[#F5AE19]' : 'w-5 bg-white/30 group-hover/dot:bg-white/60'
                  }`} />
                </button>
              ))}
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  className="ml-2 w-8 h-8 flex items-center justify-center rounded-full text-[#A8ADB7] hover:text-white"
                  aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
                >
                  {userPaused ? <FiPlay size={13} /> : <FiPause size={13} />}
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:block text-[#A8ADB7] text-xs tabular-nums mr-2">
                {String(idx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button type="button" onClick={() => go(idx - 1)} aria-label="Previous featured title"
                className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-white/20 bg-black/30 backdrop-blur text-white flex items-center justify-center hover:border-[#F5AE19] hover:text-[#F5AE19] transition-colors">
                <FiChevronLeft size={20} />
              </button>
              <button type="button" onClick={() => go(idx + 1)} aria-label="Next featured title"
                className="w-10 h-10 md:w-11 md:h-11 rounded-full border border-white/20 bg-black/30 backdrop-blur text-white flex items-center justify-center hover:border-[#F5AE19] hover:text-[#F5AE19] transition-colors">
                <FiChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
