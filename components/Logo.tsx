import Link from 'next/link';

/** Brand lockup: gold monogram + wordmark, with optional tagline. */
export default function Logo({ tagline = true, className = '' }: { tagline?: boolean; className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 flex-shrink-0 focus-ring rounded ${className}`} aria-label="Iwacuflix — Home">
      <svg viewBox="0 0 32 32" className="w-8 h-8 md:w-9 md:h-9 flex-shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#F5AE19" />
        <rect x="7" y="5" width="18" height="4" rx="1" fill="#080A0E" />
        <rect x="12" y="9" width="8" height="14" fill="#080A0E" />
        <rect x="7" y="23" width="18" height="4" rx="1" fill="#080A0E" />
        <path d="M14.5 12.5 L18.5 16 L14.5 19.5 Z" fill="#F5AE19" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-bebas text-[1.6rem] md:text-[1.75rem] text-white" style={{ letterSpacing: '0.14em' }}>
          IWACU<span className="text-[#F5AE19]">FLIX</span>
        </span>
        {tagline && (
          <span className="hidden sm:block text-[0.55rem] font-semibold tracking-[0.28em] text-[#A8ADB7] mt-0.5 uppercase">
            Watch • Enjoy • Be Inspired
          </span>
        )}
      </span>
    </Link>
  );
}
