'use client';
import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { adminFetchAnalytics, adminExportAnalytics } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatSeconds, getWatchStatus, type WatchHistoryItem, type AnalyticsStats, type DailyWatchData } from '@/types/analytics';
import {
  WatchTimeLine, DailyViewsLine, TopVideosBar, CompletionPie,
} from '@/components/admin/analytics/AnalyticsCharts';
import {
  FiLoader, FiClock, FiTrendingUp, FiUsers, FiCheckCircle,
  FiSearch, FiDownload, FiChevronLeft, FiChevronRight,
  FiArrowUp, FiArrowDown, FiBarChart2, FiEye, FiRadio,
} from 'react-icons/fi';

// ── Status Badge ─────────────────────────────────────────────
function StatusBadge({ item }: { item: WatchHistoryItem }) {
  const s = getWatchStatus(item);
  const cls =
    s === 'Completed'   ? 'bg-green-500/15 text-green-400' :
    s === 'In Progress' ? 'bg-yellow-500/15 text-yellow-400' :
                          'bg-red-500/15 text-red-400';
  return <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${cls}`}>{s}</span>;
}

// ── Stat Card ────────────────────────────────────────────────
interface CardDef { label: string; value: string; sub: string; color: string; bg: string; Icon: React.ElementType }
function StatCard({ label, value, sub, color, bg, Icon }: CardDef) {
  return (
    <div className={`border rounded-xl p-5 ${bg}`}>
      <div className="flex items-start justify-between mb-3">
        <Icon size={20} className={color} />
        <span className="text-[#5d636e] text-[11px]">{sub}</span>
      </div>
      <p className={`text-2xl font-black ${color}`}>{value}</p>
      <p className="text-[#7d838f] text-xs mt-1">{label}</p>
    </div>
  );
}

// ── Skeleton ─────────────────────────────────────────────────
function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-white/5 rounded-lg ${className}`} />;
}

// ── Sort header ───────────────────────────────────────────────
function SortTh({ label, field, sortBy, sortDir, onSort }: {
  label: string; field: string;
  sortBy: string; sortDir: string;
  onSort: (f: string) => void;
}) {
  const active = sortBy === field;
  return (
    <th
      className="text-left px-4 py-3 cursor-pointer select-none hover:text-white transition-colors"
      onClick={() => onSort(field)}
    >
      <span className="flex items-center gap-1">
        {label}
        {active ? (
          sortDir === 'asc' ? <FiArrowUp size={11} /> : <FiArrowDown size={11} />
        ) : (
          <span className="opacity-20"><FiArrowDown size={11} /></span>
        )}
      </span>
    </th>
  );
}

export default function AnalyticsPage() {
  const [stats,      setStats]      = useState<AnalyticsStats | null>(null);
  const [history,    setHistory]    = useState<WatchHistoryItem[]>([]);
  const [total,      setTotal]      = useState(0);
  const [pages,      setPages]      = useState(1);
  const [page,       setPage]       = useState(1);
  const [daily,      setDaily]      = useState<DailyWatchData[]>([]);
  const [topVideos,     setTopVideos]     = useState<{ title: string; watchTimeMinutes: number; views: number }[]>([]);
  const [topVideoViews, setTopVideoViews] = useState<{ title: string; views: number }[]>([]);
  const [compDist,      setCompDist]      = useState<{ name: string; value: number }[]>([]);
  const [liveNow,       setLiveNow]       = useState(0);
  const [liveConnected, setLiveConnected] = useState(false);
  const [loading,    setLoading]    = useState(true);
  const [tblLoading, setTblLoading] = useState(false);
  const [search,     setSearch]     = useState('');
  const [searchInput,setSearchInput]= useState('');
  const [startDate,  setStartDate]  = useState('');
  const [endDate,    setEndDate]    = useState('');
  const [sortBy,     setSortBy]     = useState('lastWatchedAt');
  const [sortDir,    setSortDir]    = useState<'asc'|'desc'>('desc');
  const PAGE_SIZE = 20;

  const fetchHistory = useCallback(async (p: number) => {
    setTblLoading(true);
    try {
      const params: Record<string, string> = { page: String(p), pageSize: String(PAGE_SIZE), sortBy, sortDir };
      if (search)    params.search    = search;
      if (startDate) params.startDate = startDate;
      if (endDate)   params.endDate   = endDate;
      const res = await adminFetchAnalytics(params);
      setHistory(res.items);
      setTotal(res.total);
      setPages(res.pages);
    } catch { /* silent */ }
    finally { setTblLoading(false); }
  }, [search, startDate, endDate, sortBy, sortDir]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      adminFetchAnalytics({ action: 'stats' }),
      adminFetchAnalytics({ action: 'daily', days: '30' }),
      adminFetchAnalytics({ action: 'topVideos' }),
      adminFetchAnalytics({ action: 'topVideosByViews' }),
      adminFetchAnalytics({ action: 'completionDist' }),
    ]).then(([s, d, tv, tvv, cd]) => {
      setStats(s);
      setDaily(d);
      setTopVideos(tv);
      setTopVideoViews(tvv);
      setCompDist(cd);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchHistory(page); }, [fetchHistory, page]);
  useEffect(() => { setPage(1); }, [search, startDate, endDate, sortBy, sortDir]);

  // ── Live SSE stream ───────────────────────────────────────
  const fetchHistoryRef = useRef(fetchHistory);
  fetchHistoryRef.current = fetchHistory;

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    let active = true;
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch('/api/admin/analytics/stream', {
          headers: { Authorization: `Bearer ${token}` },
          signal:  controller.signal,
        });
        if (!res.ok || !res.body) return;
        setLiveConnected(true);

        const reader = res.body.getReader();
        const dec    = new TextDecoder();
        let buf      = '';

        while (active) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n');
          buf = lines.pop() ?? '';

          let event = '';
          for (const line of lines) {
            if (line.startsWith('event: ')) { event = line.slice(7).trim(); }
            else if (line.startsWith('data: ')) {
              try {
                const payload = JSON.parse(line.slice(6));
                if (event === 'stats') {
                  setStats(payload);
                  if (payload.liveNow !== undefined) setLiveNow(payload.liveNow);
                } else if (event === 'watch') {
                  if (payload.liveNow !== undefined) setLiveNow(payload.liveNow);
                  // Refresh history table after a brief delay
                  setTimeout(() => { if (active) fetchHistoryRef.current(1); }, 1_500);
                }
              } catch { /* ignore malformed */ }
              event = '';
            }
          }
        }
      } catch { /* aborted or network error */ }
      setLiveConnected(false);
    })();

    return () => {
      active = false;
      controller.abort();
      setLiveConnected(false);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSort = (field: string) => {
    if (sortBy === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortDir('desc'); }
  };

  const handleSearch = () => setSearch(searchInput.trim());

  const exportParams = useMemo(() => {
    const p: Record<string, string> = {};
    if (startDate) p.startDate = startDate;
    if (endDate)   p.endDate   = endDate;
    return p;
  }, [startDate, endDate]);

  const cards: CardDef[] = !stats ? [] : [
    { label: 'Watch Time Today',     value: formatSeconds(stats.watchTime.today),        sub: 'last 24h',        color: 'text-[#F5AE19]', bg: 'bg-[#F5AE19]/10 border-[#F5AE19]/20',   Icon: FiClock },
    { label: 'Watch Time This Week', value: formatSeconds(stats.watchTime.week),         sub: 'last 7 days',     color: 'text-blue-400',  bg: 'bg-blue-500/10 border-blue-500/20',     Icon: FiClock },
    { label: 'Watch Time This Month',value: formatSeconds(stats.watchTime.month),        sub: 'last 30 days',    color: 'text-purple-400',bg: 'bg-purple-500/10 border-purple-500/20', Icon: FiClock },
    { label: 'All-Time Watch Time',  value: formatSeconds(stats.watchTime.allTime),      sub: 'total',           color: 'text-yellow-400',bg: 'bg-yellow-500/10 border-yellow-500/20', Icon: FiClock },
    { label: 'Total Views',          value: stats.totalVideosWatched.toLocaleString(),   sub: 'unique sessions', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20',   Icon: FiEye },
    { label: 'Avg Completion Rate',  value: `${stats.avgCompletionRate}%`,               sub: 'across all views',color: 'text-teal-400',  bg: 'bg-teal-500/10 border-teal-500/20',     Icon: FiCheckCircle },
    { label: 'Watching Right Now',   value: liveNow.toLocaleString(),                    sub: 'live sessions',   color: 'text-red-400',   bg: 'bg-red-500/10 border-red-500/20',       Icon: FiRadio },
    { label: 'Active This Month',    value: stats.activeUsers.month.toLocaleString(),    sub: 'last 30 days',    color: 'text-pink-400',  bg: 'bg-pink-500/10 border-pink-500/20',     Icon: FiTrendingUp },
  ];

  return (
    <div className="p-6 md:p-10 max-w-7xl">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="section-title text-white text-4xl md:text-5xl">Video Analytics</h1>
            {liveConnected && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-[#7d838f] text-sm mt-1">Watch time and engagement insights</p>
        </div>
        <button
          onClick={() => adminExportAnalytics(exportParams)}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/[0.08] text-gray-300 hover:text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          <FiDownload size={14} /> Export CSV
        </button>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map(c => <StatCard key={c.label} {...c} />)}
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <ChartCard title="Watch Time Over Time" icon={FiTrendingUp}>
          {loading ? <Skeleton className="h-52" /> : <WatchTimeLine data={daily} />}
        </ChartCard>
        <ChartCard title="Daily Views" icon={FiEye}>
          {loading ? <Skeleton className="h-52" /> : <DailyViewsLine data={daily} />}
        </ChartCard>
        <ChartCard title="Most Watched Videos (by Time)" icon={FiBarChart2}>
          {loading ? <Skeleton className="h-52" /> : <TopVideosBar data={topVideos} />}
        </ChartCard>
        <ChartCard title="Most Watched Videos (by Views)" icon={FiEye}>
          {loading ? <Skeleton className="h-52" /> : <TopVideosBar data={topVideoViews.map(v => ({ title: v.title, watchTimeMinutes: v.views, views: v.views }))} />}
        </ChartCard>
        <ChartCard title="Completion Rate Distribution" icon={FiCheckCircle}>
          {loading ? <Skeleton className="h-52" /> : <CompletionPie data={compDist} />}
        </ChartCard>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex flex-1 min-w-48 items-center gap-2 bg-white/5 border border-white/[0.08] rounded-lg px-3">
          <FiSearch size={14} className="text-[#7d838f] flex-shrink-0" />
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search user or video…"
            className="bg-transparent text-sm text-white placeholder-[#5d636e] outline-none py-2 w-full"
          />
          {searchInput && (
            <button onClick={() => { setSearchInput(''); setSearch(''); }} className="text-[#7d838f] hover:text-white">×</button>
          )}
        </div>
        <input
          type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
          className="bg-white/5 border border-white/[0.08] text-[#A8ADB7] text-sm rounded-lg px-3 py-2 outline-none"
        />
        <input
          type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
          className="bg-white/5 border border-white/[0.08] text-[#A8ADB7] text-sm rounded-lg px-3 py-2 outline-none"
        />
        <button
          onClick={handleSearch}
          className="bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          Search
        </button>
      </div>

      {/* Watch History Table */}
      <div className="border border-white/[0.08] rounded-xl overflow-hidden mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
          <h2 className="text-white font-semibold text-sm flex items-center gap-2">
            <FiEye size={15} className="text-[#7d838f]" /> Watch History
          </h2>
          <span className="text-[#7d838f] text-xs">{total.toLocaleString()} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#7d838f] text-xs uppercase tracking-wide bg-white/[0.02]">
                <th className="text-left px-4 py-3">Session</th>
                <SortTh label="Video"        field="videoId"          {...{ sortBy, sortDir, onSort: handleSort }} />
                <SortTh label="Watch Time"   field="watchTimeSeconds" {...{ sortBy, sortDir, onSort: handleSort }} />
                <SortTh label="Completion"   field="completionRate"   {...{ sortBy, sortDir, onSort: handleSort }} />
                <SortTh label="Last Watched" field="lastWatchedAt"    {...{ sortBy, sortDir, onSort: handleSort }} />
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Details</th>
              </tr>
            </thead>
            <tbody>
              {tblLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.05]">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-[#5d636e] py-14">
                    <p className="text-4xl mb-2">📊</p>
                    <p className="text-sm">No watch history yet.</p>
                    <p className="text-xs mt-1 text-gray-700">Watch time is tracked when logged-in users play videos.</p>
                  </td>
                </tr>
              ) : (
                history.map(item => (
                  <tr key={item.id} className="border-b border-white/[0.05] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <span className="text-[#7d838f] font-mono text-[11px]" title={item.sessionId}>
                        {item.sessionId.slice(0, 8)}…
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.video.thumbnail} alt="" className="w-10 h-6 rounded object-cover bg-gray-800 hidden sm:block flex-shrink-0"
                             onError={e => ((e.target as HTMLImageElement).style.display = 'none')} />
                        <Link href={`/admin/analytics/video/${item.video.id}`} className="text-white hover:text-[#F5AE19] transition-colors truncate max-w-[160px]">
                          {item.video.title}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-300 font-mono text-xs">{formatSeconds(item.watchTimeSeconds)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-[#F5AE19] rounded-full" style={{ width: `${Math.min(100, item.completionRate)}%` }} />
                        </div>
                        <span className="text-[#A8ADB7] text-xs">{Math.round(item.completionRate)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#7d838f] text-xs">
                      {item.lastWatchedAt ? new Date(item.lastWatchedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge item={item} /></td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <Link href={`/admin/analytics/video/${item.video.id}`}
                            className="text-[11px] text-[#F5AE19] hover:underline">Video</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.08]">
            <span className="text-[#7d838f] text-xs">Page {page} of {pages} · {total.toLocaleString()} records</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                      className="p-1.5 rounded-lg text-[#A8ADB7] hover:text-white hover:bg-white/5 disabled:opacity-30 transition-colors">
                <FiChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.min(5, pages) }, (_, i) => {
                const start = Math.max(1, Math.min(page - 2, pages - 4));
                const n = start + i;
                return (
                  <button key={n} onClick={() => setPage(n)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${
                      n === page ? 'bg-[#F5AE19] text-[#080A0E]' : 'text-[#A8ADB7] hover:bg-white/5 hover:text-white'
                    }`}>{n}</button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                      className="p-1.5 rounded-lg text-[#A8ADB7] hover:text-white hover:bg-white/5 disabled:opacity-30 transition-colors">
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

function ChartCard({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="border border-white/[0.08] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={16} className="text-[#F5AE19]" />
        <h3 className="text-white font-semibold text-sm">{title}</h3>
      </div>
      {children}
    </div>
  );
}
