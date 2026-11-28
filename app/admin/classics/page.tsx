'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FiSearch, FiLoader, FiCheck, FiX, FiExternalLink, FiPlus, FiChevronLeft, FiChevronRight, FiInfo, FiAlertTriangle,
} from 'react-icons/fi';
import {
  adminClassicsSearch, adminClassicDetails, adminClassicImport, adminFetchCategories, ClassicHit, ClassicDetails,
} from '@/lib/api';

type Sort = 'popular' | 'oldest' | 'newest';
const errMsg = (e: unknown) =>
  (e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong. Try again.';

export default function ClassicsPage() {
  const [q,        setQ]        = useState('');
  const [query,    setQuery]    = useState('');
  const [sort,     setSort]     = useState<Sort>('popular');
  const [page,     setPage]     = useState(1);
  const [data,     setData]     = useState<{ total: number; pageSize: number; items: ClassicHit[] } | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [open,     setOpen]     = useState<ClassicHit | null>(null);
  const [cats,     setCats]     = useState<string[]>(['Classics']);
  const [toast,    setToast]    = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await adminClassicsSearch(query, page, sort)); }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  }, [query, page, sort]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    adminFetchCategories()
      .then((rows: { name: string }[]) => setCats(Array.from(new Set(['Classics', ...rows.map((r) => r.name)]))))
      .catch(() => {});
  }, []);

  const pages = data ? Math.max(1, Math.min(500, Math.ceil(data.total / data.pageSize))) : 1;
  const markAdded = (id: string) =>
    setData((d) => d && { ...d, items: d.items.map((i) => (i.identifier === id ? { ...i, added: true } : i)) });

  return (
    <div className="p-6 md:p-10 max-w-7xl">
      <div className="mb-6">
        <p className="eyebrow mb-2">Free films</p>
        <h1 className="section-title text-white text-4xl md:text-5xl">Classics (archive.org)</h1>
        <p className="text-[#7d838f] text-sm mt-2 max-w-3xl">
          Feature films from the Internet Archive that are marked <b className="text-[#A8ADB7]">public domain</b>.
          Each one you add is saved as a <b className="text-[#A8ADB7]">draft</b>: check it, then publish it from Manage.
        </p>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#11151C] px-4 py-3 text-xs text-[#A8ADB7]">
        <FiInfo className="mt-0.5 flex-shrink-0 text-[#F5AE19]" size={15} />
        <span>
          Rights labels on archive.org are added by uploaders. Before publishing, open the archive.org page and make sure the film is
          really free to show (for example, an old film whose copyright has expired). Only films with a public-domain label and a playable MP4 can be added.
        </span>
      </div>

      {toast && <div className="fixed top-4 right-4 z-[130] px-4 py-3 rounded-lg text-sm font-medium shadow-xl bg-green-600 text-white">{toast}</div>}

      <form className="flex flex-wrap gap-3 mb-6" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(q.trim()); }}>
        <div className="flex-1 min-w-[14rem] flex items-center gap-2 bg-[#151922] border border-white/[0.08] rounded-lg px-3 focus-within:border-[#F5AE19]">
          <FiSearch className="text-[#7d838f]" size={15} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, e.g. Chaplin, Nosferatu, Phantom"
            aria-label="Search classics" className="w-full bg-transparent py-2 text-sm text-white outline-none placeholder-[#5d636e]" />
        </div>
        <select value={sort} onChange={(e) => { setSort(e.target.value as Sort); setPage(1); }} aria-label="Sort"
          className="bg-[#151922] border border-white/[0.08] text-[#A8ADB7] text-sm rounded-lg px-3 py-2 outline-none">
          <option value="popular">Most popular</option>
          <option value="oldest">Oldest first</option>
          <option value="newest">Recently added to archive.org</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] text-sm font-semibold">Search</button>
      </form>

      {error && (
        <div role="alert" className="mb-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <FiAlertTriangle /> {error}
          <button type="button" onClick={load} className="ml-auto underline">Try again</button>
        </div>
      )}

      {data && !loading && (
        <p className="text-[#7d838f] text-xs mb-3 tabular-nums">
          {data.total.toLocaleString()} film{data.total !== 1 ? 's' : ''}{query ? ` matching “${query}”` : ''} · page {page} of {pages}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><FiLoader className="animate-spin text-[#F5AE19]" size={30} /></div>
      ) : data && data.items.length === 0 ? (
        <div className="text-center py-16 border border-white/[0.08] rounded-xl text-[#A8ADB7] text-sm">No public-domain films match. Try another word.</div>
      ) : data && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
          {data.items.map((it) => (
            <li key={it.identifier}>
              <button type="button" onClick={() => setOpen(it)} className="group w-full text-left focus-ring rounded-xl">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#191D25] ring-1 ring-white/[0.08] group-hover:ring-[#F5AE19]/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={it.thumb} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => ((e.target as HTMLImageElement).style.visibility = 'hidden')} />
                  {it.added && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#F5AE19] text-[#080A0E] rounded px-1.5 py-0.5">
                      <FiCheck size={11} /> On Iwacuflix
                    </span>
                  )}
                </div>
                <p className="mt-2 text-white text-sm font-semibold line-clamp-2 leading-snug">{it.title}</p>
                <p className="text-[#7d838f] text-xs tabular-nums">{it.year ?? 'Year unknown'} · {it.downloads.toLocaleString()} views</p>
              </button>
            </li>
          ))}
        </ul>
      )}

      {data && pages > 1 && !loading && (
        <div className="flex items-center justify-center gap-3 mt-8 text-sm text-[#A8ADB7]">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page" className="p-2 rounded-lg hover:bg-white/5 disabled:opacity-30"><FiChevronLeft /></button>
          <span className="tabular-nums">Page {page} of {pages}</span>
          <button type="button" onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page >= pages} aria-label="Next page" className="p-2 rounded-lg hover:bg-white/5 disabled:opacity-30"><FiChevronRight /></button>
        </div>
      )}

      {open && (
        <ClassicDialog
          hit={open}
          categories={cats}
          onClose={() => setOpen(null)}
          onAdded={(title) => { markAdded(open.identifier); setOpen(null); setToast(`“${title}” added as a draft`); setTimeout(() => setToast(''), 3500); }}
        />
      )}
    </div>
  );
}

function ClassicDialog({ hit, categories, onClose, onAdded }: {
  hit: ClassicHit; categories: string[]; onClose: () => void; onAdded: (title: string) => void;
}) {
  const [d,        setD]        = useState<ClassicDetails | null>(null);
  const [error,    setError]    = useState('');
  const [category, setCategory] = useState('Classics');
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    adminClassicDetails(hit.identifier).then(setD).catch((e) => setError(errMsg(e)));
  }, [hit.identifier]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !saving) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  const add = async () => {
    setSaving(true); setError('');
    try { await adminClassicImport(hit.identifier, category); onAdded(d?.title ?? hit.title); }
    catch (e) { setError(errMsg(e)); setSaving(false); }
  };

  const blocked = d && (!d.publicDomain || !d.video);

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm" onClick={() => !saving && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={hit.title}
        className="w-full max-w-3xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto bg-[#11151C] border border-white/10 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div className="min-w-0">
            <p className="eyebrow">archive.org</p>
            <h2 className="text-white text-xl font-extrabold leading-tight mt-1">{d?.title ?? hit.title}</h2>
            <p className="text-[#7d838f] text-xs mt-1">{d?.year ?? hit.year ?? 'Year unknown'}{d?.runtime ? ` · ${d.runtime}` : ''}</p>
          </div>
          <button type="button" onClick={onClose} disabled={saving} aria-label="Close" className="text-[#7d838f] hover:text-white p-1"><FiX size={20} /></button>
        </div>

        <div className="p-5 space-y-4">
          {error && <p role="alert" className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2.5">{error}</p>}
          {!d && !error && <div className="flex justify-center py-12"><FiLoader className="animate-spin text-[#F5AE19]" size={26} /></div>}

          {d && (
            <>
              {/* Real preview of the file that would be used */}
              {d.video ? (
                <video src={d.video.url} poster={d.thumbnail} controls preload="none" playsInline
                  className="w-full rounded-xl bg-black aspect-video" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.thumbnail} alt="" className="w-full max-h-72 object-contain rounded-xl bg-black" />
              )}

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className={`rounded-lg px-3 py-2.5 ring-1 ${d.publicDomain ? 'bg-green-500/10 ring-green-500/30 text-green-300' : 'bg-red-500/10 ring-red-500/30 text-red-300'}`}>
                  <b>{d.publicDomain ? 'Marked public domain' : 'Not marked public domain'}</b>
                  {d.licenseurl && <span className="block text-[11px] opacity-80 break-all mt-0.5">{d.licenseurl}</span>}
                </div>
                <div className={`rounded-lg px-3 py-2.5 ring-1 ${d.video ? 'bg-white/[0.04] ring-white/10 text-[#D5D8DE]' : 'bg-red-500/10 ring-red-500/30 text-red-300'}`}>
                  {d.video ? (
                    <><b>Video:</b> {d.video.format}{d.video.width ? ` · ${d.video.width}×${d.video.height}` : ''}{d.video.sizeMB ? ` · ${d.video.sizeMB} MB` : ''}</>
                  ) : <b>No browser-playable MP4 in this item</b>}
                </div>
              </div>

              {d.description && <p className="text-sm text-[#A8ADB7] leading-relaxed whitespace-pre-line line-clamp-[8]">{d.description}</p>}

              {d.thumbnailIsSmall && (
                <p className="text-[11px] text-amber-300/90 bg-amber-500/10 ring-1 ring-amber-500/25 rounded-lg px-3 py-2">
                  archive.org only has a small picture for this film, so its card may look soft. After adding it, use
                  Manage → Edit → Replace image to upload a sharper one (for example a screenshot or the film&apos;s poster).
                </p>
              )}

              <a href={d.page} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-[#F5AE19] hover:underline">
                Open on archive.org to check rights <FiExternalLink size={12} />
              </a>

              <div className="flex flex-wrap items-end gap-3 border-t border-white/[0.06] pt-4">
                <label className="text-xs text-[#A8ADB7]">
                  <span className="block mb-1 uppercase tracking-wide">Category</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="bg-[#080A0E] border border-white/10 text-white text-sm rounded-lg px-3 py-2 outline-none">
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                {hit.added ? (
                  <Link href="/admin/manage" className="inline-flex items-center gap-2 text-sm text-[#F5AE19] hover:underline py-2">
                    <FiCheck /> Already on Iwacuflix, see Manage
                  </Link>
                ) : (
                  <button type="button" onClick={add} disabled={saving || !!blocked}
                    className="inline-flex items-center gap-2 bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] font-semibold px-5 py-2.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed">
                    {saving ? <FiLoader className="animate-spin" size={15} /> : <FiPlus size={15} />} {saving ? 'Adding…' : 'Add as draft'}
                  </button>
                )}
                <p className="text-[11px] text-[#5d636e] basis-full">Added as a draft movie in “Worldwide”. Nothing is visible on the site until you publish it.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
