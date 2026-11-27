'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { IconType } from 'react-icons';
import {
  FiZap, FiSmile, FiFeather, FiHeart, FiTarget, FiMoon, FiVideo, FiCompass,
  FiCpu, FiStar, FiGlobe, FiMusic, FiUsers, FiFilm, FiShuffle, FiArrowUpRight,
} from 'react-icons/fi';

export interface Genre {
  name: string;
  /** Artwork of a real title in this category, used as the tile backdrop. */
  image?: string;
}

// Visual treatment only — the genres themselves always come from the database.
const ICONS: [RegExp, IconType][] = [
  [/afric|rwand|nollywood/i, FiGlobe],
  [/action/i, FiZap],
  [/comed/i, FiSmile],
  [/drama/i, FiFeather],
  [/roman|love/i, FiHeart],
  [/thrill|crime|myster/i, FiTarget],
  [/horror/i, FiMoon],
  [/document/i, FiVideo],
  [/advent/i, FiCompass],
  [/sci|fantas/i, FiCpu],
  [/anim|kid|famil/i, FiStar],
  [/music/i, FiMusic],
  [/communit|social/i, FiUsers],
];
const iconFor = (name: string) => ICONS.find(([re]) => re.test(name))?.[1] ?? FiFilm;

export default function GenreSection({ genres, onSurprise }: { genres: Genre[]; onSurprise?: () => void }) {
  const [broken, setBroken] = useState<Set<string>>(() => new Set());

  return (
    <section id="genres" aria-labelledby="genres-heading" className="py-10 md:py-14 scroll-mt-24">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="eyebrow mb-2">Categories</p>
            <h2 id="genres-heading" className="section-title text-white text-[1.9rem] md:text-[2.4rem]">Browse by Genre</h2>
          </div>
          {onSurprise && genres.length > 0 && (
            <button
              type="button"
              onClick={onSurprise}
              className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold text-[#A8ADB7] hover:text-[#F5AE19] border border-white/10 hover:border-[#F5AE19]/50 rounded-full px-4 py-2 transition-colors"
            >
              <FiShuffle size={14} aria-hidden="true" /> Surprise me
            </button>
          )}
        </div>

        {genres.length === 0 ? (
          <p className="text-[#A8ADB7] text-sm border border-dashed border-white/10 rounded-xl px-5 py-8 text-center">
            Categories will appear here as titles are published.
          </p>
        ) : (
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 md:gap-4">
            {genres.map(({ name, image }) => {
              const Icon = iconFor(name);
              const showImg = image && !broken.has(name);
              return (
                <li key={name}>
                  <Link
                    href={`/?category=${encodeURIComponent(name)}`}
                    className="group relative flex flex-col justify-between h-28 md:h-32 p-4 rounded-xl overflow-hidden bg-[#191D25] ring-1 ring-white/[0.06] hover:ring-[#F5AE19]/50 transition-all duration-300 focus-ring"
                  >
                    {showImg && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        onError={() => setBroken((b) => new Set(b).add(name))}
                        className="absolute inset-0 w-full h-full object-cover opacity-25 grayscale-[40%] group-hover:opacity-40 group-hover:scale-105 transition-all duration-500"
                      />
                    )}
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-[#080A0E]/30 via-[#080A0E]/60 to-[#080A0E]/90" />
                    <span className="relative w-9 h-9 rounded-lg bg-[#F5AE19]/10 ring-1 ring-[#F5AE19]/25 flex items-center justify-center text-[#F5AE19]">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <span className="relative flex items-center justify-between gap-2">
                      <span className="text-white font-bold text-sm md:text-[0.95rem] truncate">{name}</span>
                      <FiArrowUpRight className="flex-shrink-0 text-[#A8ADB7] group-hover:text-[#F5AE19] transition-colors" size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
