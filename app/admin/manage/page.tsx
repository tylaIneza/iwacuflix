'use client';
import { useEffect, useState, useCallback } from 'react';
import { adminFetchContent, adminTogglePublish, adminDeleteContent, adminUpdateContent, adminUploadThumbnail, adminSetVersion, ContentVersion } from '@/lib/api';
import { suggestTranslator } from '@/lib/versionHints';
import { prepareThumbnail } from '@/lib/imageTools';
import ThumbnailPreview, { UploadInfo } from '@/components/admin/ThumbnailPreview';
import { Content } from '@/components/ContentCard';
import {
  FiEdit2, FiTrash2, FiEye, FiEyeOff, FiLoader, FiSearch,
  FiCheckCircle, FiAlertCircle, FiX, FiUpload,
} from 'react-icons/fi';

const CATEGORIES = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary', 'Fantasy', 'Other'];

export default function ManagePage() {
  const [items,     setItems]     = useState<Content[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [typeFilter,setTypeFilter]= useState('');
  const [toast,     setToast]     = useState<{ msg: string; ok: boolean } | null>(null);
  const [editItem,  setEditItem]  = useState<Content | null>(null);
  const [delId,     setDelId]     = useState<string | null>(null);
  const [saving,    setSaving]    = useState(false);
  const [thumbBusy, setThumbBusy] = useState(false);
  // Agasobanuye / Worldwide sorting
  const [versionFilter, setVersionFilter] = useState<'' | 'agasobanuye' | 'original' | 'unset' | 'suggested'>('');
  const [selected,      setSelected]      = useState<Set<string>>(new Set());
  const [bulkTranslator, setBulkTranslator] = useState('');
  const [bulkBusy,      setBulkBusy]      = useState(false);

  const applyVersion = async (ids: string[], version: ContentVersion, translator?: string) => {
    if (!ids.length) return;
    setBulkBusy(true);
    try {
      const { updated } = await adminSetVersion(ids, version, translator?.trim() || undefined);
      const t = translator?.trim();
      setItems((prev) => prev.map((c) => ids.includes(c._id)
        ? { ...c, version, translator: version === 'agasobanuye' ? (t || c.translator || null) : null }
        : c));
      setSelected(new Set());
      showToast(`${updated} title${updated !== 1 ? 's' : ''} → ${version === 'agasobanuye' ? 'Agasobanuye' : version === 'original' ? 'Worldwide' : 'not set'}`);
    } catch {
      showToast('Could not update titles', false);
    } finally {
      setBulkBusy(false);
    }
  };
  const toggleSelect = (id: string) => setSelected((prev) => {
    const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next;
  });
  const [thumbInfo, setThumbInfo] = useState<UploadInfo | null>(null);

  // Replace an existing title's artwork (resized in the browser first).
  const replaceThumbnail = async (file: File) => {
    if (!editItem || !file.type.startsWith('image/')) return;
    setThumbBusy(true);
    try {
      const prepared = await prepareThumbnail(file);
      const { url } = await adminUploadThumbnail(prepared.file);
      setEditItem((it) => (it ? { ...it, thumbnail: url } : it));
      setThumbInfo({ originalBytes: prepared.originalBytes, finalBytes: prepared.finalBytes, resized: prepared.resized });
    } catch {
      showToast('Image upload failed', false);
    } finally {
      setThumbBusy(false);
    }
  };

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetchContent(typeFilter ? { type: typeFilter } : undefined);
      setItems(data);
    } catch {
      showToast('Failed to load content', false);
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => { load(); }, [load]);

  const handleTogglePublish = async (id: string) => {
    try {
      const updated = await adminTogglePublish(id);
      setItems((prev) => prev.map((c) => (c._id === id ? updated : c)));
      showToast(updated.isPublished ? 'Published!' : 'Unpublished');
    } catch {
      showToast('Failed to toggle publish', false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminDeleteContent(id);
      setItems((prev) => prev.filter((c) => c._id !== id));
      showToast('Deleted');
    } catch {
      showToast('Delete failed', false);
    } finally {
      setDelId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    try {
      const updated = await adminUpdateContent(editItem._id, {
        title:       editItem.title,
        description: editItem.description,
        thumbnail:   editItem.thumbnail,
        videoUrl:    editItem.videoUrl,
        type:        editItem.type,
        category:    editItem.category,
        season:      editItem.season,
        episode:     editItem.episode,
        isPublished: editItem.isPublished,
        version:     editItem.version ?? null,
        translator:  editItem.version === 'agasobanuye' ? (editItem.translator ?? '') : null,
      });
      setItems((prev) => prev.map((c) => (c._id === editItem._id ? updated : c)));
      showToast('Saved!');
      setEditItem(null);
    } catch {
      showToast('Save failed', false);
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((c) => {
    const q = search.toLowerCase();
    const textOk = !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
      || (c.translator ?? '').toLowerCase().includes(q);
    const v = c.version ?? null;
    const versionOk =
      versionFilter === '' ? true :
      versionFilter === 'unset' ? v === null :
      versionFilter === 'suggested' ? v === null && !!suggestTranslator(c.title) :
      v === versionFilter;
    return textOk && versionOk;
  });
  const suggestedCount = items.filter((c) => !c.version && suggestTranslator(c.title)).length;
  const unsetCount     = items.filter((c) => !c.version).length;
  const translators    = Array.from(new Set(items.map((c) => c.translator).filter((t): t is string => !!t))).sort();
  const allShownSelected = filtered.length > 0 && filtered.every((c) => selected.has(c._id));
  const toggleAllShown = () => setSelected(allShownSelected ? new Set() : new Set(filtered.map((c) => c._id)));

  return (
    <div className="p-6 md:p-10">
      <div className="mb-6">
        <h1 className="section-title text-white text-4xl md:text-5xl">Manage Content</h1>
        <p className="text-[#7d838f] text-sm mt-1">{items.length} total items</p>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium shadow-xl animate-fade-in ${
          toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.ok ? <FiCheckCircle /> : <FiAlertCircle />} {toast.msg}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2 bg-[#151922] border border-white/[0.08] rounded-lg px-3 py-2">
          <FiSearch size={14} className="text-[#7d838f]" />
          <input
            type="text" placeholder="Search…" value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-white text-sm outline-none w-40 placeholder-[#5d636e]"
          />
        </div>
        <select
          value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-[#151922] border border-white/[0.08] text-[#A8ADB7] text-sm rounded-lg px-3 py-2 outline-none"
        >
          <option value="">All types</option>
          <option value="movie">Movies</option>
          <option value="series">Series</option>
        </select>
        <select
          value={versionFilter} onChange={(e) => { setVersionFilter(e.target.value as typeof versionFilter); setSelected(new Set()); }}
          className="bg-[#151922] border border-white/[0.08] text-[#A8ADB7] text-sm rounded-lg px-3 py-2 outline-none"
          aria-label="Filter by version"
        >
          <option value="">All versions</option>
          <option value="agasobanuye">Agasobanuye</option>
          <option value="original">Worldwide</option>
          <option value="unset">Not set ({unsetCount})</option>
          <option value="suggested">Suggested Agasobanuye ({suggestedCount})</option>
        </select>
        <button
          onClick={load}
          className="px-4 py-2 border border-white/[0.08] rounded-lg text-[#A8ADB7] hover:text-white text-sm transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Bulk: mark selected titles */}
      {selected.size > 0 && (
        <div className="sticky top-2 z-30 mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-[#151922] ring-1 ring-[#F5AE19]/40 px-4 py-3 shadow-xl">
          <span className="text-white text-sm font-semibold mr-1">{selected.size} selected</span>
          <input
            list="translator-options" value={bulkTranslator} onChange={(e) => setBulkTranslator(e.target.value)}
            placeholder="Translator (optional)" maxLength={100}
            className="bg-[#11151C] border border-white/10 text-white text-sm rounded-lg px-3 py-1.5 outline-none focus:border-[#F5AE19] w-44 placeholder-[#5d636e]"
          />
          <button disabled={bulkBusy} onClick={() => applyVersion([...selected], 'agasobanuye', bulkTranslator)}
            className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] disabled:opacity-50">
            Mark Agasobanuye
          </button>
          <button disabled={bulkBusy} onClick={() => applyVersion([...selected], 'original')}
            className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-white/15 text-white hover:bg-white/5 disabled:opacity-50">
            Mark Worldwide
          </button>
          <button disabled={bulkBusy} onClick={() => applyVersion([...selected], null)}
            className="px-3 py-1.5 rounded-lg text-sm text-[#A8ADB7] hover:text-white disabled:opacity-50">
            Clear
          </button>
          <button onClick={() => setSelected(new Set())} className="ml-auto text-xs text-[#7d838f] hover:text-white">Unselect all</button>
        </div>
      )}
      <datalist id="translator-options">{translators.map((t) => <option key={t} value={t} />)}</datalist>

      {/* Content list */}
      {loading ? (
        <div className="flex justify-center py-20">
          <FiLoader className="animate-spin text-[#F5AE19]" size={30} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-[#5d636e] border border-white/[0.08] rounded-xl">
          No content found.
        </div>
      ) : (
        <>
          {/* Mobile: stacked cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((c) => (
              <div key={c._id} className={`border rounded-xl p-3 flex gap-3 ${selected.has(c._id) ? 'border-[#F5AE19]/50 bg-[#F5AE19]/[0.04]' : 'border-white/[0.08]'}`}>
                <input type="checkbox" checked={selected.has(c._id)} onChange={() => toggleSelect(c._id)}
                  aria-label={`Select ${c.title}`} className="mt-1 accent-[#F5AE19] flex-shrink-0" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.thumbnail} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                  className="w-16 h-10 rounded object-cover bg-gray-800 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{c.title}</p>
                  <p className="text-[#7d838f] text-xs mt-0.5 capitalize">
                    {c.type} · {c.category}
                    {c.type === 'series' && c.season && c.episode ? ` · S${c.season}E${c.episode}` : ''}
                  </p>
                  <VersionCell c={c} onAccept={(t) => applyVersion([c._id], 'agasobanuye', t)} busy={bulkBusy} />
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-[11px] px-2 py-1 rounded-full font-semibold ${
                      c.isPublished ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'
                    }`}>
                      {c.isPublished ? 'Published' : 'Draft'}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleTogglePublish(c._id)}
                        title={c.isPublished ? 'Unpublish' : 'Publish'}
                        className="p-1.5 rounded hover:bg-white/10 text-[#A8ADB7] hover:text-white transition-colors"
                      >
                        {c.isPublished ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                      </button>
                      <button
                        onClick={() => { setEditItem(c); setThumbInfo(null); }}
                        className="p-1.5 rounded hover:bg-white/10 text-[#A8ADB7] hover:text-blue-400 transition-colors"
                      >
                        <FiEdit2 size={15} />
                      </button>
                      <button
                        onClick={() => setDelId(c._id)}
                        className="p-1.5 rounded hover:bg-white/10 text-[#A8ADB7] hover:text-red-400 transition-colors"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block border border-white/[0.08] rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#7d838f] text-xs uppercase tracking-wide">
                <th className="text-left pl-4 py-3 w-8">
                  <input type="checkbox" checked={allShownSelected} onChange={toggleAllShown} aria-label="Select all shown" className="accent-[#F5AE19]" />
                </th>
                <th className="text-left px-4 py-3 w-8">#</th>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Type</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Category</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Episode</th>
                <th className="text-left px-4 py-3">Version</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c._id} className={`border-b border-white/[0.05] transition-colors ${selected.has(c._id) ? 'bg-[#F5AE19]/[0.05]' : 'hover:bg-white/[0.02]'}`}>
                  <td className="pl-4 py-3">
                    <input type="checkbox" checked={selected.has(c._id)} onChange={() => toggleSelect(c._id)} aria-label={`Select ${c.title}`} className="accent-[#F5AE19]" />
                  </td>
                  <td className="px-4 py-3 text-[#5d636e]">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.thumbnail} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                        className="w-12 h-7 rounded object-cover bg-gray-800 hidden sm:block"
                      />
                      <span className="text-white font-medium truncate max-w-[140px] md:max-w-[200px]">{c.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#A8ADB7] hidden lg:table-cell capitalize">{c.type}</td>
                  <td className="px-4 py-3 text-[#A8ADB7] hidden lg:table-cell">{c.category}</td>
                  <td className="px-4 py-3 text-[#7d838f] hidden md:table-cell text-xs">
                    {c.type === 'series' && c.season && c.episode ? `S${c.season}E${c.episode}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <VersionCell c={c} onAccept={(t) => applyVersion([c._id], 'agasobanuye', t)} busy={bulkBusy} />
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] px-2 py-1 rounded-full font-semibold ${
                      c.isPublished ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'
                    }`}>
                      {c.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {/* Toggle */}
                      <button
                        onClick={() => handleTogglePublish(c._id)}
                        title={c.isPublished ? 'Unpublish' : 'Publish'}
                        className="p-1.5 rounded hover:bg-white/10 text-[#A8ADB7] hover:text-white transition-colors"
                      >
                        {c.isPublished ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                      </button>
                      {/* Edit */}
                      <button
                        onClick={() => { setEditItem(c); setThumbInfo(null); }}
                        className="p-1.5 rounded hover:bg-white/10 text-[#A8ADB7] hover:text-blue-400 transition-colors"
                      >
                        <FiEdit2 size={15} />
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => setDelId(c._id)}
                        className="p-1.5 rounded hover:bg-white/10 text-[#A8ADB7] hover:text-red-400 transition-colors"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}

      {/* Delete confirmation modal */}
      {delId && (
        <Modal onClose={() => setDelId(null)}>
          <div className="text-center p-2">
            <p className="text-white font-semibold text-lg mb-2">Delete content?</p>
            <p className="text-[#A8ADB7] text-sm mb-6">This cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDelId(null)} className="px-5 py-2 border border-white/10 text-[#A8ADB7] hover:text-white rounded-lg text-sm transition-colors">
                Cancel
              </button>
              <button onClick={() => handleDelete(delId)} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors">
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Edit modal */}
      {editItem && (
        <Modal onClose={() => setEditItem(null)}>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <h2 className="text-white font-bold text-lg mb-2">Edit Content</h2>

            {(['title', 'thumbnail', 'videoUrl'] as const).map((field) => (
              <div key={field}>
                <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">{field}</label>
                <input
                  type="text" value={String(editItem[field])}
                  onChange={(e) => { setEditItem({ ...editItem, [field]: e.target.value }); if (field === 'thumbnail') setThumbInfo(null); }}
                  className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-[#F5AE19]"
                />
                {field === 'thumbnail' && (
                  <div className="mt-2 space-y-2">
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#A8ADB7] hover:text-white cursor-pointer border border-white/10 rounded-lg px-3 py-1.5">
                      {thumbBusy ? <FiLoader className="animate-spin" size={13} /> : <FiUpload size={13} />}
                      {thumbBusy ? 'Optimising & uploading…' : 'Replace image'}
                      <input
                        type="file" accept="image/*" className="hidden" disabled={thumbBusy}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) replaceThumbnail(f); e.target.value = ''; }}
                      />
                    </label>
                    {editItem.thumbnail && (
                      <ThumbnailPreview src={editItem.thumbnail} title={editItem.title} info={thumbInfo} />
                    )}
                  </div>
                )}
              </div>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">Version</label>
                <select
                  value={editItem.version ?? ''}
                  onChange={(e) => setEditItem({ ...editItem, version: (e.target.value || null) as ContentVersion })}
                  className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option value="">Not set</option>
                  <option value="agasobanuye">Agasobanuye (Kinyarwanda)</option>
                  <option value="original">Worldwide (original language)</option>
                </select>
              </div>
              {editItem.version === 'agasobanuye' && (
                <div>
                  <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">Translator</label>
                  <input
                    list="translator-options" value={editItem.translator ?? ''} maxLength={100}
                    onChange={(e) => setEditItem({ ...editItem, translator: e.target.value })}
                    placeholder={suggestTranslator(editItem.title) ?? 'e.g. Rocky'}
                    className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-[#F5AE19]"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">Description</label>
              <textarea
                value={editItem.description} rows={2}
                onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-[#F5AE19] resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">Type</label>
                <select
                  value={editItem.type}
                  onChange={(e) => setEditItem({ ...editItem, type: e.target.value as 'movie' | 'series' })}
                  className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option value="movie">Movie</option>
                  <option value="series">Series</option>
                </select>
              </div>
              <div>
                <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">Category</label>
                <select
                  value={editItem.category}
                  onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
                  className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none"
                >
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {editItem.type === 'series' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['season', 'episode'] as const).map((f) => (
                  <div key={f}>
                    <label className="text-[#7d838f] text-xs uppercase tracking-wide block mb-1">{f}</label>
                    <input
                      type="number" min={1} value={editItem[f] ?? 1}
                      onChange={(e) => setEditItem({ ...editItem, [f]: Number(e.target.value) })}
                      className="w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-[#F5AE19]"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditItem({ ...editItem, isPublished: !editItem.isPublished })}
                className={`relative w-10 h-5 rounded-full transition-colors ${editItem.isPublished ? 'bg-[#F5AE19]' : 'bg-gray-700'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${editItem.isPublished ? 'translate-x-5' : ''}`} />
              </button>
              <span className="text-[#A8ADB7] text-sm">{editItem.isPublished ? 'Published' : 'Draft'}</span>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="submit" disabled={saving}
                className="flex items-center gap-2 bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] px-5 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {saving ? <FiLoader className="animate-spin" size={14} /> : null} Save
              </button>
              <button type="button" onClick={() => setEditItem(null)} className="px-5 py-2 border border-white/10 text-[#A8ADB7] hover:text-white rounded-lg text-sm transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/** Version badge for a row, with a one-click "Accept" for suggested Agasobanuye titles. */
function VersionCell({ c, onAccept, busy }: { c: Content; onAccept: (translator: string) => void; busy: boolean }) {
  if (c.version === 'agasobanuye') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#F5AE19] bg-[#F5AE19]/10 ring-1 ring-[#F5AE19]/30 rounded px-2 py-0.5 whitespace-nowrap">
        Agasobanuye{c.translator ? <span className="normal-case font-semibold text-[#F5AE19]/80">· {c.translator}</span> : null}
      </span>
    );
  }
  if (c.version === 'original') {
    return <span className="text-[11px] font-semibold text-[#A8ADB7] bg-white/5 ring-1 ring-white/10 rounded px-2 py-0.5">Worldwide</span>;
  }
  const guess = suggestTranslator(c.title);
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#5d636e] whitespace-nowrap">
      Not set
      {guess && (
        <button
          type="button" disabled={busy} onClick={() => onAccept(guess)}
          title={`Mark as Agasobanuye, translator ${guess}`}
          className="text-[#F5AE19] hover:underline disabled:opacity-50"
        >
          · Agasobanuye by {guess}? Accept
        </button>
      )}
    </span>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#151922] border border-white/[0.08] rounded-xl p-6 w-full max-w-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-2xl animate-fade-in relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#7d838f] hover:text-white">
          <FiX size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}
