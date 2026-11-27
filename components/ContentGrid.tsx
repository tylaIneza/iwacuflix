'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { FiChevronLeft, FiChevronRight, FiArrowRight } from 'react-icons/fi';
import ContentCard, { Content } from './ContentCard';
import { WatchEntry } from '@/lib/auth';

interface Props {
  title: string;
  items: Content[];
  watchMap?: Record<string, WatchEntry>;
  /** Small gold label above the title. */
  eyebrow?: string;
  subtitle?: string;
  seeAllHref?: string;
  id?: string;
  /** Kept for backwards compatibility — renders the gold eyebrow style. */
  accent?: boolean;
}

/** Horizontal, scroll-snapping row of cards with desktop arrow controls. */
export default function ContentRow({ title, items, watchMap, eyebrow, subtitle, seeAllHref, id, accent }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  if (!items.length) return null;

  const scroll = (dir: 'l' | 'r') => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: (dir === 'r' ? 1 : -1) * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const headingId = id ? `${id}-heading` : undefined;

  return (
    <section id={id} aria-labelledby={headingId} className="py-6 md:py-8 scroll-mt-24">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 flex items-end justify-between gap-4 mb-4 md:mb-5">
        <div className="min-w-0">
          {(eyebrow || accent) && <p className="eyebrow mb-2">{eyebrow ?? 'For you'}</p>}
          <h2 id={headingId} className="section-title text-white text-[1.9rem] md:text-[2.4rem]">{title}</h2>
          {subtitle && <p className="text-[#A8ADB7] text-sm mt-2 max-w-xl">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {seeAllHref && (
            <Link href={seeAllHref} className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-[#F5AE19] hover:text-[#FFC547] mr-1 md:mr-3 focus-ring rounded">
              See all <FiArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
          {items.length > 3 && (
            <div className="hidden md:flex gap-2">
              <button type="button" onClick={() => scroll('l')} aria-label={`Scroll ${title} left`}
                className="w-9 h-9 rounded-full border border-white/15 text-white flex items-center justify-center hover:border-[#F5AE19] hover:text-[#F5AE19] transition-colors">
                <FiChevronLeft size={18} />
              </button>
              <button type="button" onClick={() => scroll('r')} aria-label={`Scroll ${title} right`}
                className="w-9 h-9 rounded-full border border-white/15 text-white flex items-center justify-center hover:border-[#F5AE19] hover:text-[#F5AE19] transition-colors">
                <FiChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={rowRef}
        className="content-row snap-x snap-mandatory gap-3 md:gap-4 pt-2 pb-4 px-4 md:px-8 xl:px-12 scroll-px-4 md:scroll-px-8 xl:scroll-px-12 max-w-[1600px] mx-auto"
      >
        {items.map((item) => (
          <ContentCard key={item._id} content={item} progress={watchMap?.[item._id]?.progress} />
        ))}
      </div>
    </section>
  );
}
