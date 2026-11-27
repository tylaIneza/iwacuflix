'use client';
import Link from 'next/link';
import { useState } from 'react';
import { FiPlay } from 'react-icons/fi';

/**
 * Closing banner. Uses artwork from a real published title as its backdrop
 * (no third-party imagery), with a designed gradient fallback.
 */
export default function FinalCTA({ image, href }: { image?: string; href: string }) {
  const [broken, setBroken] = useState(false);

  return (
    <section aria-labelledby="final-cta-heading" className="relative isolate overflow-hidden mt-6">
      {image && !broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          className="absolute inset-0 -z-10 w-full h-full object-cover opacity-45"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_90%_at_50%_100%,rgba(245,174,25,0.22),transparent_70%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#080A0E] via-[#080A0E]/70 to-[#080A0E]" />

      <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 py-24 md:py-32 text-center">
        <p className="eyebrow mb-4">Watch • Enjoy • Be Inspired</p>
        <h2 id="final-cta-heading" className="section-title text-white text-[2.5rem] sm:text-6xl lg:text-[4.75rem] max-w-5xl mx-auto">
          Africa&apos;s entertainment. For everyone. Everywhere.
        </h2>
        <p className="mt-5 text-[#D5D8DE] md:text-lg">Discover your next favorite story on Iwacuflix.</p>
        <Link href={href} className="btn-gold mt-9">
          <FiPlay size={16} fill="currentColor" aria-hidden="true" /> Start Watching Now
        </Link>
      </div>
    </section>
  );
}
