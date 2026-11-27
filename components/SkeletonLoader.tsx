export function SkeletonCard() {
  return (
    <div className="flex-shrink-0 w-[68vw] max-w-[280px] sm:w-60 lg:w-64 2xl:w-72">
      <div className="aspect-video skeleton rounded-xl" />
      <div className="mt-3 h-3.5 skeleton rounded w-3/4" />
      <div className="mt-2 h-3 skeleton rounded w-1/2" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="py-6 md:py-8 max-w-[1600px] mx-auto" aria-hidden="true">
      <div className="h-8 skeleton rounded w-48 mb-5 mx-4 md:mx-8 xl:mx-12" />
      <div className="flex gap-3 md:gap-4 px-4 md:px-8 xl:px-12 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );
}

/** Same footprint as HeroBanner so content swap causes no layout shift. */
export function SkeletonHero() {
  return (
    <div className="relative min-h-[clamp(600px,86svh,940px)] bg-[linear-gradient(180deg,#11151C,#080A0E)]" aria-hidden="true">
      <div className="min-h-[clamp(600px,86svh,940px)] max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 flex flex-col justify-end pb-24 md:pb-28">
        <div className="max-w-2xl space-y-4">
          <div className="h-14 md:h-20 skeleton rounded w-4/5" />
          <div className="h-4 skeleton rounded w-full max-w-xl" />
          <div className="h-4 skeleton rounded w-2/3" />
          <div className="flex gap-3 pt-6">
            <div className="h-12 skeleton rounded-lg w-40" />
            <div className="h-12 skeleton rounded-lg w-40" />
          </div>
        </div>
      </div>
    </div>
  );
}
