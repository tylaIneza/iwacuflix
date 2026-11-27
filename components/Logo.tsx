import Link from 'next/link';

const DEPTH_LAYERS = 6; // px of extrusion behind the badge

/**
 * Brand lockup: animated 3D gold monogram + wordmark, with optional tagline.
 * Pure CSS (see "3D logo" in globals.css). Honors prefers-reduced-motion.
 */
export default function Logo({ tagline = true, className = '' }: { tagline?: boolean; className?: string }) {
  return (
    <Link href="/" className={`logo3d flex items-center gap-2.5 flex-shrink-0 focus-ring rounded ${className}`} aria-label="Iwacuflix — Home">
      <span className="logo3d-scene w-8 h-8 md:w-9 md:h-9 flex-shrink-0" aria-hidden="true">
        <span className="logo3d-tile">
          {/* Extrusion: stacked layers fading darker toward the back */}
          {Array.from({ length: DEPTH_LAYERS }, (_, i) => (
            <span
              key={i}
              className="logo3d-depth"
              style={{
                transform: `translateZ(-${i + 1}px)`,
                background: i === DEPTH_LAYERS - 1 ? '#5E3F05' : `hsl(39 ${86 - i * 4}% ${40 - i * 3}%)`,
              }}
            />
          ))}
          {/* Front face */}
          {/* Gold comes from CSS (.logo3d-face), so repeated logos never clash on SVG ids */}
          <svg viewBox="0 0 32 32" className="logo3d-face">
            <rect x="7" y="5" width="18" height="4" rx="1" fill="#080A0E" />
            <rect x="12" y="9" width="8" height="14" fill="#080A0E" />
            <rect x="7" y="23" width="18" height="4" rx="1" fill="#080A0E" />
            <path d="M14.5 12.5 L18.5 16 L14.5 19.5 Z" fill="#F5AE19" />
          </svg>
          {/* Moving light sheen */}
          <span className="logo3d-shine" />
        </span>
      </span>

      <span className="flex flex-col leading-none">
        <span className="logo3d-word font-bebas text-[1.6rem] md:text-[1.75rem]" style={{ letterSpacing: '0.14em' }}>
          <span className="logo3d-iwacu">IWACU</span><span className="logo3d-flix">FLIX</span>
        </span>
        {tagline && (
          <span className="logo3d-tagline hidden sm:block text-[0.55rem] font-semibold tracking-[0.28em] text-[#A8ADB7] mt-0.5 uppercase">
            Watch • Enjoy • Be Inspired
          </span>
        )}
      </span>
    </Link>
  );
}
