import Link from 'next/link';
import { FiArrowRight, FiFilm } from 'react-icons/fi';

/**
 * Presentation-only creators section. There is no creator submission system yet,
 * so the CTA leads to the existing contact form.
 */
export default function CreatorBanner() {
  return (
    <section id="creators" aria-labelledby="creators-heading" className="py-10 md:py-16 scroll-mt-24">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12">
        <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/[0.07] bg-[linear-gradient(115deg,#191D25_0%,#11151C_55%,#1a1408_100%)] px-6 py-12 md:px-14 md:py-16">
          {/* Film-strip motif */}
          <div aria-hidden="true" className="hidden md:flex absolute right-10 lg:right-20 top-1/2 -translate-y-1/2 flex-col gap-3 rotate-[-8deg] opacity-80">
            {[0, 1, 2].map((r) => (
              <div key={r} className="flex gap-3" style={{ transform: `translateX(${r * 28}px)` }}>
                {[0, 1, 2].map((c) => (
                  <div key={c} className="w-24 lg:w-32 aspect-video rounded-md border border-[#F5AE19]/25 bg-[#F5AE19]/[0.04] flex items-center justify-center">
                    {r === 1 && c === 1 && <FiFilm className="text-[#F5AE19]" size={22} />}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="relative max-w-xl">
            <p className="eyebrow mb-3">For filmmakers & creators</p>
            <h2 id="creators-heading" className="section-title text-white text-[2.3rem] sm:text-5xl md:text-[3.6rem]">
              Your stories deserve a global audience.
            </h2>
            <p className="mt-5 text-[#A8ADB7] md:text-lg leading-relaxed">
              Join Iwacuflix and bring your stories to viewers around the world.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/contact-us" className="btn-gold">
                Become a Creator <FiArrowRight size={16} aria-hidden="true" />
              </Link>
              <p className="text-[#7d838f] text-xs max-w-[16rem]">
                Tell us about your work through our contact form — choose &ldquo;Business&rdquo; as the enquiry type.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
