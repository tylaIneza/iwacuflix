'use client';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiArrowLeft, FiRefreshCw, FiSearch } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroBanner from '@/components/HeroBanner';
import AdUnit from '@/components/AdUnit';
import ContentRow from '@/components/ContentGrid';
import ContentCard, { Content } from '@/components/ContentCard';
import { SkeletonHero, SkeletonRow, SkeletonCard } from '@/components/SkeletonLoader';
import GenreSection, { Genre } from './GenreSection';
import AfricanCinemaSection, { AFRICAN_PATTERN } from './AfricanCinemaSection';
import CreatorBanner from './CreatorBanner';
import FinalCTA from './FinalCTA';
import { fetchContent, recordVisit } from '@/lib/api';
import { getContinueWatching, WatchEntry } from '@/lib/auth';
import { getWatchlist } from '@/lib/watchlist';

/** The homepage only needs a recent slice of the catalog, not every record. */
const HOME_LIMIT = 100;
const ROW_MAX = 16;
/** Only call a row "Trending" once enough titles have real plays. */
const TRENDING_MIN = 4;

const byNewest = (a: Content, b: Content) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

// ── Homepage (no filters) ───────────────────────────────────
interface HeroText {
  headline?: string;
  intro?: string;
  /** African Cinema section source (Admin → Homepage). */
  africanMode?: 'auto' | 'categories' | 'hidden';
  africanCategories?: string[];
}

function HomeSections({ headline, intro, africanMode = 'auto', africanCategories = [] }: HeroText) {
  const router = useRouter();
  const [all,      setAll]      = useState<Content[]>([]);
  const [status,   setStatus]   = useState<'loading' | 'ready' | 'error'>('loading');
  const [watching, setWatching] = useState<WatchEntry[]>([]);
  const [myList,   setMyList]   = useState<{ id: string }[]>([]);

  const load = useCallback(() => {
    setStatus('loading');
    fetchContent({ limit: String(HOME_LIMIT) })
      .then((rows: Content[]) => { setAll(rows.slice(0, HOME_LIMIT)); setStatus('ready'); })
      .catch((err) => { console.error(err); setStatus('error'); });
  }, []);

  useEffect(() => {
    load();
    setWatching(getContinueWatching());
    setMyList(getWatchlist());
    const sync = () => setMyList(getWatchlist());
    window.addEventListener('watchlist-change', sync);
    return () => window.removeEventListener('watchlist-change', sync);
  }, [load]);

  // Agasobanuye / Worldwide rows: fetched directly so older titles are included.
  // Results are also checked here, in case an older API ignores the filter.
  const [agaso, setAgaso] = useState<Content[]>([]);
  const [world, setWorld] = useState<Content[]>([]);
  useEffect(() => {
    fetchContent({ version: 'agasobanuye', limit: String(ROW_MAX) })
      .then((rows: Content[]) => setAgaso(rows.filter((c) => c.version === 'agasobanuye').slice(0, ROW_MAX)))
      .catch(() => setAgaso([]));
    fetchContent({ version: 'original', limit: String(ROW_MAX) })
      .then((rows: Content[]) => setWorld(rows.filter((c) => c.version === 'original').slice(0, ROW_MAX)))
      .catch(() => setWorld([]));
  }, []);

  // "categories" mode: fetch the chosen categories directly, so older titles
  // outside the homepage's recent slice are included too.
  const [chosenAfrican, setChosenAfrican] = useState<Content[]>([]);
  const catKey = africanCategories.join('\u0000');
  useEffect(() => {
    if (africanMode !== 'categories' || africanCategories.length === 0) { setChosenAfrican([]); return; }
    const wanted = new Set(africanCategories.map((c) => c.toLowerCase()));
    Promise.all(africanCategories.map((category) => fetchContent({ category }).catch(() => [])))
      .then((lists: Content[][]) => {
        const byId = new Map<string, Content>();
        // The API matches categories loosely; keep exact (case-insensitive) matches only.
        lists.flat().forEach((c) => { if (wanted.has(c.category?.trim().toLowerCase())) byId.set(c._id, c); });
        setChosenAfrican([...byId.values()].sort(byNewest).slice(0, ROW_MAX));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [africanMode, catKey]);

  const d = useMemo(() => {
    const newest = [...all].sort(byNewest);
    const movies = newest.filter((c) => c.type === 'movie');
    const series = newest.filter((c) => c.type === 'series');

    // No "featured" flag or view stats exist: feature the most recently added movies.
    const featured = (movies.length ? movies : newest).slice(0, 5);

    const genreMap = new Map<string, Genre>();
    for (const c of newest) {
      const name = c.category?.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (!genreMap.has(key)) genreMap.set(key, { name, image: c.thumbnail || undefined });
    }

    // Real play counts (content.views). No fabricated popularity.
    const trending = newest
      .filter((c) => (c.views ?? 0) > 0)
      .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
      .slice(0, ROW_MAX);

    const african = newest.filter((c) => AFRICAN_PATTERN.test(`${c.category} ${c.title}`)).slice(0, ROW_MAX);
    const explore = [...movies].sort((a, b) => a.title.localeCompare(b.title)).slice(0, ROW_MAX);
    const ctaArt  = newest.find((c) => c.thumbnail && c._id !== featured[0]?._id)?.thumbnail ?? featured[0]?.thumbnail;

    return {
      featured, explore, african, ctaArt,
      trending: trending.length >= TRENDING_MIN ? trending : [],
      series:   series.slice(0, ROW_MAX),
      newest:   newest.slice(0, 12),
      genres:   Array.from(genreMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
      hasMovies: movies.length > 0,
    };
  }, [all]);

  const watchMap = useMemo(() => Object.fromEntries(watching.map((w) => [w.id, w])), [watching]);
  const byId     = useMemo(() => new Map(all.map((c) => [c._id, c])), [all]);
  const continueContent = useMemo(
    () => watching.map(({ id }) => byId.get(id)).filter((c): c is Content => !!c).slice(0, ROW_MAX),
    [watching, byId]
  );
  const myListContent = useMemo(
    () => myList.map(({ id }) => byId.get(id)).filter((c): c is Content => !!c).slice(0, ROW_MAX),
    [myList, byId]
  );

  const surprise = () => {
    if (!all.length) return;
    router.push(`/watch/${all[Math.floor(Math.random() * all.length)]._id}`);
  };

  if (status === 'loading') {
    return (<><SkeletonHero /><SkeletonRow /><SkeletonRow /></>);
  }

  if (status === 'error') {
    // A failed request is NOT an empty catalog — say so and offer a retry.
    return (
      <>
        <HeroBanner items={[]} headline={headline} intro={intro} />
        <div className="max-w-xl mx-auto px-4 py-16 text-center" role="alert">
          <p className="text-white font-semibold">We couldn&apos;t load the catalog right now.</p>
          <p className="text-[#A8ADB7] text-sm mt-2">Please check your connection and try again.</p>
          <button type="button" onClick={load} className="btn-ghost mt-6"><FiRefreshCw size={15} /> Try again</button>
        </div>
      </>
    );
  }

  const empty = all.length === 0;
  const browseHref = d.hasMovies ? '/?type=movie' : '/?type=series';

  return (
    <>
      <HeroBanner items={d.featured} headline={headline} intro={intro} />

      <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12">
        <AdUnit slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} className="my-6" />
      </div>

      {continueContent.length > 0 && (
        <ContentRow id="continue" eyebrow="Pick up where you left off" title="Continue Watching" items={continueContent} watchMap={watchMap} />
      )}
      {myListContent.length > 0 && (
        <ContentRow id="my-list" eyebrow="Saved for later" title="My List" items={myListContent} watchMap={watchMap} seeAllHref="/list" />
      )}

      <ContentRow id="agasobanuye" eyebrow="Mu Kinyarwanda" title="Agasobanuye" items={agaso} watchMap={watchMap} seeAllHref="/?version=agasobanuye" />
      <ContentRow id="worldwide" eyebrow="Original language" title="Worldwide" items={world} watchMap={watchMap} seeAllHref="/?version=original" />

      {d.trending.length > 0 && (
        <ContentRow id="trending" eyebrow="Most watched on Iwacuflix" title="🔥 Trending Now" items={d.trending} watchMap={watchMap} />
      )}

      {/* Neutral discovery row: makes no popularity claims. */}
      <ContentRow
        id="explore"
        eyebrow="On Iwacuflix"
        title="Explore Movies"
        items={d.explore}
        watchMap={watchMap}
        seeAllHref="/?type=movie"
      />

      <GenreSection genres={d.genres} onSurprise={empty ? undefined : surprise} />

      <ContentRow
        id="new-releases"
        eyebrow="Recently added"
        title="New Releases"
        items={d.newest}
        watchMap={watchMap}
      />

      <ContentRow id="series" eyebrow="Binge-worthy" title="Series" items={d.series} watchMap={watchMap} seeAllHref="/?type=series" />

      {africanMode !== 'hidden' && (
        <AfricanCinemaSection items={africanMode === 'categories' ? chosenAfrican : d.african} />
      )}

      <CreatorBanner />

      {!empty && <FinalCTA image={d.ctaArt} href={browseHref} />}
    </>
  );
}

// ── Filtered views: ?type= / ?category= / ?q= ──────────────────
function BrowseView({ type, category, q, version }: { type: string; category: string; q: string; version: string }) {
  const [items,  setItems]  = useState<Content[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const load = useCallback(() => {
    setStatus('loading');
    // Search and filtering run on the server via the existing API parameters.
    const params: Record<string, string> = {};
    if (q) params.search = q;
    else if (category) params.category = category;
    else if (version) params.version = version;
    else if (type) params.type = type;
    fetchContent(params)
      .then((rows: Content[]) => {
        setItems(!q && !category && version ? rows.filter((c) => c.version === version) : rows);
        setStatus('ready');
      })
      .catch((err) => { console.error(err); setStatus('error'); });
  }, [type, category, q, version]);

  useEffect(() => { load(); }, [load]);

  const byVersion = !q && !category && !!version;
  const heading = q ? `Results for “${q}”` : category ? category
    : version === 'agasobanuye' ? 'Agasobanuye' : version === 'original' ? 'Worldwide'
    : type === 'series' ? 'Series' : 'Movies';
  const eyebrow = q ? 'Search' : category ? 'Category'
    : version === 'agasobanuye' ? 'Mu Kinyarwanda' : version === 'original' ? 'Original language' : 'Browse';
  const tabs = [
    { href: '/?type=movie',           label: 'Movies',      on: !q && !category && !version && type === 'movie' },
    { href: '/?type=series',          label: 'Series',      on: !q && !category && !version && type === 'series' },
    { href: '/?version=agasobanuye',  label: 'Agasobanuye', on: byVersion && version === 'agasobanuye' },
    { href: '/?version=original',     label: 'Worldwide',   on: byVersion && version === 'original' },
  ];

  return (
    <div className="pt-28 md:pt-32 pb-16 max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 min-h-[70vh]">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[#A8ADB7] hover:text-white text-sm mb-6 focus-ring rounded">
        <FiArrowLeft size={14} aria-hidden="true" /> Back to home
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div className="min-w-0">
          <p className="eyebrow mb-2">{eyebrow}</p>
          <h1 className="section-title text-white text-4xl md:text-6xl break-words">{heading}</h1>
          {status === 'ready' && (
            <p className="text-[#A8ADB7] text-sm mt-3">{items.length} title{items.length !== 1 ? 's' : ''}</p>
          )}
        </div>
        <nav aria-label="Browse type" className="flex gap-2">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} aria-current={t.on ? 'page' : undefined}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                t.on ? 'bg-[#F5AE19] text-[#080A0E] border-[#F5AE19]' : 'text-[#A8ADB7] border-white/10 hover:text-white hover:border-white/30'
              }`}>
              {t.label}
            </Link>
          ))}
          <Link href="/#genres" className="px-4 py-2 rounded-full text-sm font-semibold border text-[#A8ADB7] border-white/10 hover:text-white hover:border-white/30 transition-colors">
            Genres
          </Link>
        </nav>
      </div>

      <AdUnit slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} className="mb-8" />

      {status === 'loading' && (
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8" aria-busy="true">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="[&>div]:w-full [&>div]:max-w-none"><SkeletonCard /></div>)}
        </div>
      )}

      {status === 'error' && (
        <div className="text-center py-20" role="alert">
          <p className="text-white font-semibold">We couldn&apos;t load these titles.</p>
          <button type="button" onClick={load} className="btn-ghost mt-6"><FiRefreshCw size={15} /> Try again</button>
        </div>
      )}

      {status === 'ready' && items.length === 0 && (
        <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl">
          <FiSearch className="mx-auto text-[#F5AE19]" size={32} aria-hidden="true" />
          <p className="text-white font-semibold mt-4">{q ? 'Nothing matched your search.' : 'No titles here yet.'}</p>
          <p className="text-[#A8ADB7] text-sm mt-2">{q ? 'Try a different title, genre or keyword.' : 'Check back soon — new titles are added regularly.'}</p>
          <Link href="/" className="btn-gold mt-7">Back to home</Link>
        </div>
      )}

      {status === 'ready' && items.length > 0 && (
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
          {items.map((c) => <ContentCard key={c._id} content={c} fluid />)}
        </div>
      )}
    </div>
  );
}

function HomeRouter(hero: HeroText) {
  const params   = useSearchParams();
  const type     = params.get('type') ?? '';
  const category = params.get('category') ?? '';
  const q        = (params.get('q') ?? '').trim();
  const v        = params.get('version') ?? '';
  const version  = v === 'agasobanuye' || v === 'original' ? v : '';
  const browsing = !!(q || category || version || type === 'movie' || type === 'series');

  return browsing ? <BrowseView type={type} category={category} q={q} version={version} /> : <HomeSections {...hero} />;
}

export default function HomeView(hero: HeroText) {
  // Existing site-visit analytics for the homepage.
  useEffect(() => { recordVisit('/'); }, []);

  return (
    <div className="min-h-screen bg-[#080A0E] overflow-x-clip">
      <Navbar />
      <main id="main">
        <Suspense fallback={<><SkeletonHero /><SkeletonRow /></>}>
          <HomeRouter {...hero} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
