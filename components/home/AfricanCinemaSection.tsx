import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import ContentCard, { Content } from '../ContentCard';

/**
 * "Automatic" mode: titles whose category or title clearly marks them as African cinema.
 * Matches at the start of a word only, so e.g. "Umuganda" is not read as "Uganda".
 */
export const AFRICAN_PATTERN =
  /\b(afric|rwand|kinyarwanda|nollywood|nigeri|kenya|ghana|uganda|tanzania|congo|burundi|swahili|ethiopia|senegal|cameroon|zambia|zimbabwe)/i;

export default function AfricanCinemaSection({ items }: { items: Content[] }) {
  const hasItems = items.length > 0;

  return (
    <section aria-labelledby="african-heading" className="relative py-14 md:py-20 my-6 md:my-10 bg-[#11151C] overflow-hidden">
      {/* Subtle geometric band — a quiet nod to woven textile patterns */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] bg-[repeating-linear-gradient(90deg,#F5AE19_0_28px,transparent_28px_36px,#D99A13_36px_44px,transparent_44px_56px)] opacity-70"
      />
      <div aria-hidden="true" className="absolute -right-40 -top-40 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(245,174,25,0.10),transparent_65%)]" />

      <div className="relative max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-8 lg:gap-12 items-center">
        <div>
          <p className="eyebrow mb-3">Spotlight</p>
          <h2 id="african-heading" className="section-title text-white text-[2.6rem] md:text-[3.4rem]">African Cinema</h2>
          <p className="mt-4 text-[#A8ADB7] leading-relaxed">
            Experience the creativity, culture, and unforgettable stories of African filmmakers.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {hasItems ? (
              <Link href={`/?category=${encodeURIComponent(items[0].category)}`} className="btn-gold">
                Explore collection <FiArrowRight size={16} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link href="/?type=movie" className="btn-gold">Browse all movies</Link>
                <Link href="/#creators" className="btn-ghost">Submit your film</Link>
              </>
            )}
          </div>
        </div>

        {hasItems ? (
          <div className="content-row snap-x snap-mandatory gap-3 md:gap-4 pt-2 pb-4 -mx-4 px-4 md:mx-0 md:px-0">
            {items.map((c) => <ContentCard key={c._id} content={c} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.07] bg-[#080A0E]/50 px-6 py-10 md:py-14 text-center">
            <p className="font-bebas text-[#F5AE19] text-2xl" style={{ letterSpacing: '0.12em' }}>Coming soon</p>
            <p className="mt-2 text-[#A8ADB7] text-sm max-w-md mx-auto">
              We&apos;re building a dedicated collection of films from across the continent. Titles will appear here as they are published.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
