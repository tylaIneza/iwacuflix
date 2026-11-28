'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { FiSearch, FiX, FiBookmark, FiMenu, FiHome, FiFilm, FiTv } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { getWatchlist } from '@/lib/watchlist';
import Logo from './Logo';

type NavKey = 'home' | 'movie' | 'series' | 'agasobanuye' | 'genres' | 'creators' | 'about';

// Every link points at a real route or a real homepage section.
const NAV: { key: NavKey; href: string; label: string }[] = [
  { key: 'home',     href: '/',              label: 'Home' },
  { key: 'movie',    href: '/?type=movie',   label: 'Movies' },
  { key: 'series',   href: '/?type=series',  label: 'Series' },
  { key: 'agasobanuye', href: '/?version=agasobanuye', label: 'Agasobanuye' },
  { key: 'genres',   href: '/#genres',       label: 'Categories' },
  { key: 'creators', href: '/#creators',     label: 'Creators' },
  { key: 'about',    href: '/about-us',      label: 'About' },
];

// Official community group (existing link).
const WHATSAPP_URL = 'https://chat.whatsapp.com/G8Cy4xq8WxNB7NqTQA83ga?s=cl&p=i&mlu=4';

const BOTTOM_NAV = [
  { key: 'home',   href: '/',             label: 'Home',    Icon: FiHome },
  { key: 'movie',  href: '/?type=movie',  label: 'Movies',  Icon: FiFilm },
  { key: 'series', href: '/?type=series', label: 'Series',  Icon: FiTv },
  { key: 'list',   href: '/list',         label: 'My List', Icon: FiBookmark },
] as const;

const SECONDARY = [
  { href: '/list',       label: 'My List' },
  { href: '/contact-us', label: 'Contact' },
];

/** useSearchParams needs a Suspense boundary on statically rendered pages. */
export default function Navbar() {
  return (
    <Suspense fallback={<NavbarView params={null} />}>
      <NavbarWithParams />
    </Suspense>
  );
}

function NavbarWithParams() {
  const params = useSearchParams();
  return <NavbarView params={params} />;
}

function NavbarView({ params }: { params: URLSearchParams | null }) {
  const pathname = usePathname();
  const router   = useRouter();
  const urlQuery = params?.get('q') ?? '';

  const [scrolled,   setScrolled]   = useState(false);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [mobileFind, setMobileFind] = useState(false);
  const [query,      setQuery]      = useState(urlQuery);
  const [listCount,  setListCount]  = useState(0);
  const mobileInput = useRef<HTMLInputElement>(null);

  useEffect(() => { setQuery(urlQuery); }, [urlQuery]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sync = () => setListCount(getWatchlist().length);
    sync();
    window.addEventListener('watchlist-change', sync);
    return () => window.removeEventListener('watchlist-change', sync);
  }, []);

  useEffect(() => { setMenuOpen(false); setMobileFind(false); }, [pathname, params]);
  useEffect(() => { if (mobileFind) mobileInput.current?.focus(); }, [mobileFind]);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const active: NavKey | null = (() => {
    if (pathname === '/about-us') return 'about';
    if (pathname !== '/') return null;
    if (params?.get('version') === 'agasobanuye') return 'agasobanuye';
    const type = params?.get('type');
    if (type === 'movie' || type === 'series') return type;
    if (params?.get('category')) return 'genres';
    if (params?.get('q')) return null;
    return 'home';
  })();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
  };

  const clear = () => {
    setQuery('');
    if (urlQuery) router.push('/');
  };

  const solid = scrolled || menuOpen || mobileFind;

  const searchField = (mobile: boolean) => (
    <form role="search" onSubmit={submit} className="relative flex items-center w-full">
      <FiSearch className="absolute left-3 text-[#A8ADB7] pointer-events-none" size={16} aria-hidden="true" />
      <label htmlFor={mobile ? 'nav-search-m' : 'nav-search'} className="sr-only">Search movies and series</label>
      <input
        id={mobile ? 'nav-search-m' : 'nav-search'}
        ref={mobile ? mobileInput : undefined}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search titles, genres…"
        autoComplete="off"
        enterKeyHint="search"
        className="w-full h-10 pl-9 pr-9 rounded-full bg-white/[0.07] border border-white/10 text-sm text-white placeholder-[#7d838f] outline-none focus:border-[#F5AE19]/70 focus:bg-white/10 transition-colors [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button type="button" onClick={clear} aria-label="Clear search" className="absolute right-2.5 p-1 text-[#A8ADB7] hover:text-white">
          <FiX size={15} />
        </button>
      )}
    </form>
  );

  return (
    <>
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,box-shadow,border-color] duration-300 border-b ${
        solid
          ? 'bg-[#080A0E]/90 backdrop-blur-xl border-white/[0.06] shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#080A0E]/85 via-[#080A0E]/40 to-transparent border-transparent'
      }`}
    >
      <nav aria-label="Main" className="max-w-[1600px] mx-auto flex items-center gap-4 xl:gap-8 px-4 md:px-8 xl:px-12 h-16 md:h-[72px]">
        <Logo />

        {/* Desktop links */}
        <ul className="hidden lg:flex items-center gap-0.5 xl:gap-1 mx-auto">
          {NAV.map(({ key, href, label }) => {
            const isActive = active === key;
            return (
              // "Creators" moves to the footer/mobile menu on mid-size screens to make room.
              <li key={key} className={key === 'creators' ? 'hidden xl:block' : undefined}>
                <Link
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-2.5 xl:px-3.5 py-2 text-[0.8rem] xl:text-sm font-semibold tracking-wide transition-colors focus-ring rounded ${
                    isActive ? 'text-white' : 'text-[#A8ADB7] hover:text-white'
                  }`}
                >
                  {label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-2.5 right-2.5 xl:left-3.5 xl:right-3.5 -bottom-0.5 h-[2px] rounded-full bg-[#F5AE19] transition-transform duration-300 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right */}
        <div className="flex items-center gap-1.5 md:gap-2 ml-auto lg:ml-0">
          <div className="hidden md:block w-52 xl:w-64">{searchField(false)}</div>

          <button
            type="button"
            onClick={() => { setMenuOpen(false); setMobileFind((v) => !v); }}
            className="md:hidden w-10 h-10 flex items-center justify-center text-[#A8ADB7] hover:text-white rounded-full"
            aria-label={mobileFind ? 'Close search' : 'Open search'}
            aria-expanded={mobileFind}
          >
            {mobileFind ? <FiX size={20} /> : <FiSearch size={20} />}
          </button>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Join our WhatsApp group — get notified of new movies"
            className="hidden md:flex items-center gap-2 h-10 px-3 2xl:px-4 rounded-full text-white text-sm font-semibold bg-[#25D366]/15 ring-1 ring-[#25D366]/40 hover:bg-[#25D366]/25 transition-colors focus-ring"
          >
            <FaWhatsapp size={17} className="text-[#25D366]" aria-hidden="true" />
            <span className="hidden 2xl:inline whitespace-nowrap">Join Group</span>
            <span className="sr-only 2xl:hidden">Join our WhatsApp group</span>
          </a>

          <Link
            href="/list"
            className={`relative hidden md:flex w-10 h-10 items-center justify-center rounded-full transition-colors focus-ring ${
              pathname === '/list' ? 'text-[#F5AE19]' : 'text-[#A8ADB7] hover:text-white'
            }`}
            aria-label={`My List${listCount ? ` (${listCount} saved)` : ''}`}
            title="My List"
          >
            <FiBookmark size={19} />
            {listCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F5AE19] text-[#080A0E] text-[10px] font-extrabold leading-4 text-center">
                {listCount > 9 ? '9+' : listCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => { setMobileFind(false); setMenuOpen((v) => !v); }}
            className="lg:hidden w-10 h-10 flex items-center justify-center text-white rounded-full hover:bg-white/10"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile search bar */}
      {mobileFind && (
        <div className="md:hidden px-4 pb-3">{searchField(true)}</div>
      )}

      {/* Mobile / tablet menu */}
      {menuOpen && (
        <div id="mobile-menu" className="lg:hidden h-[calc(100dvh-64px)] md:h-[calc(100dvh-72px)] overflow-y-auto bg-[#080A0E] border-t border-white/[0.06] px-4 md:px-8 pt-4 pb-10">
          <div className="md:hidden mb-5">{searchField(true)}</div>
          <ul className="flex flex-col">
            {NAV.map(({ key, href, label }) => {
              const isActive = active === key;
              return (
                <li key={key}>
                  <Link
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 py-3.5 border-b border-white/[0.06] font-bebas text-2xl tracking-[0.1em] ${
                      isActive ? 'text-[#F5AE19]' : 'text-white'
                    }`}
                  >
                    <span className={`w-1 h-5 rounded-full ${isActive ? 'bg-[#F5AE19]' : 'bg-transparent'}`} aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="flex gap-6 mt-6">
            {SECONDARY.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#A8ADB7] hover:text-white">
                  {label}{href === '/list' && listCount > 0 ? ` (${listCount})` : ''}
                </Link>
              </li>
            ))}
          </ul>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#25D366]">
            <FaWhatsapp size={18} aria-hidden="true" /> Join our WhatsApp group
          </a>
          <p className="mt-10 text-[0.6rem] font-semibold tracking-[0.3em] uppercase text-[#5d636e]">Watch • Enjoy • Be Inspired</p>
        </div>
      )}
    </header>

    {/* ── Mobile bottom nav (hidden on watch pages) ── */}
    <nav
      aria-label="Quick navigation"
      className={`fixed bottom-0 inset-x-0 z-50 md:hidden bg-[#080A0E]/95 backdrop-blur-xl border-t border-white/[0.08] ${
        pathname.startsWith('/watch') || menuOpen ? 'hidden' : ''
      }`}
    >
      <ul className="flex items-stretch justify-around" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        {BOTTOM_NAV.map(({ key, href, label, Icon }) => {
          const isActive = key === 'list' ? pathname === '/list' : active === key;
          return (
            <li key={key} className="flex-1">
              <Link
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 min-h-[56px]"
              >
                {isActive && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#F5AE19] rounded-full" aria-hidden="true" />}
                <span className="relative">
                  <Icon size={21} className={isActive ? 'text-[#F5AE19]' : 'text-[#A8ADB7]'} aria-hidden="true" />
                  {key === 'list' && listCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#F5AE19] text-[#080A0E] text-[9px] font-extrabold leading-4 text-center">
                      {listCount > 9 ? '9+' : listCount}
                    </span>
                  )}
                </span>
                <span className={`text-[10px] font-semibold leading-none ${isActive ? 'text-white' : 'text-[#A8ADB7]'}`}>{label}</span>
              </Link>
            </li>
          );
        })}
        <li className="flex-1">
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-1 pt-2 pb-2 min-h-[56px]">
            <span className="w-7 h-7 rounded-full bg-[#25D366] flex items-center justify-center">
              <FaWhatsapp size={16} className="text-white" aria-hidden="true" />
            </span>
            <span className="text-[10px] font-bold leading-none text-[#25D366]">WhatsApp</span>
          </a>
        </li>
      </ul>
    </nav>
    </>
  );
}
