'use client';
import { useEffect, useState } from 'react';
import { FiLoader, FiCheckCircle, FiAlertCircle, FiRotateCcw, FiSave, FiExternalLink, FiPlay, FiGlobe } from 'react-icons/fi';
import {
  adminFetchSettings, adminUpdateSettings, adminFetchCategories, adminFetchContent,
  SiteSettings, SiteSettingsResponse,
} from '@/lib/api';

type Mode = SiteSettings['africanMode'];

const MODE_OPTIONS: { value: Mode; label: string; help: string }[] = [
  { value: 'auto',       label: 'Automatic',            help: 'Shows titles whose category or title mentions Africa, Rwanda, Nollywood, Kenya, Nigeria, Ghana and similar.' },
  { value: 'categories', label: 'Use these categories', help: 'Shows titles from the categories you tick below.' },
  { value: 'hidden',     label: 'Hide this section',    help: 'Removes the African Cinema section from the homepage.' },
];

const EMPTY: SiteSettings = { heroHeadline: '', heroIntro: '', africanMode: 'auto', africanCategories: [] };

export default function HomepageSettingsPage() {
  const [meta,       setMeta]       = useState<Omit<SiteSettingsResponse, 'settings'> | null>(null);
  const [saved,      setSaved]      = useState<SiteSettings | null>(null);
  const [form,       setForm]       = useState<SiteSettings>(EMPTY);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [saving,     setSaving]     = useState(false);
  const [notice,     setNotice]     = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    Promise.all([
      adminFetchSettings(),
      // Categories list + categories actually used by titles, so none are missing.
      adminFetchCategories().catch(() => []),
      adminFetchContent().catch(() => []),
    ])
      .then(([{ settings, defaults, limits }, cats, content]) => {
        setSaved(settings); setForm(settings); setMeta({ defaults, limits });
        const names = new Set<string>();
        (cats as { name: string }[]).forEach((c) => c?.name && names.add(c.name.trim()));
        (content as { category?: string }[]).forEach((c) => c?.category && names.add(c.category.trim()));
        settings.africanCategories.forEach((c) => names.add(c));
        setCategories([...names].filter(Boolean).sort((a, b) => a.localeCompare(b)));
      })
      .catch(() => setNotice({ ok: false, msg: 'Could not load the current settings.' }))
      .finally(() => setLoading(false));
  }, []);

  const lim   = meta?.limits ?? { heroHeadline: 60, heroIntro: 220, africanCategories: 10 };
  const dirty = !!saved && JSON.stringify(form) !== JSON.stringify(saved);
  const over  = form.heroHeadline.length > lim.heroHeadline || form.heroIntro.length > lim.heroIntro;
  const empty = !form.heroHeadline.trim() || !form.heroIntro.trim();
  const noCats = form.africanMode === 'categories' && form.africanCategories.length === 0;

  const toggleCategory = (name: string) =>
    setForm((f) => {
      const on = f.africanCategories.includes(name);
      if (!on && f.africanCategories.length >= lim.africanCategories) return f;
      return { ...f, africanCategories: on ? f.africanCategories.filter((c) => c !== name) : [...f.africanCategories, name] };
    });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setNotice(null);
    try {
      const { settings } = await adminUpdateSettings(form);
      setSaved(settings); setForm(settings);
      setNotice({ ok: true, msg: 'Saved. The homepage now uses these settings.' });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setNotice({ ok: false, msg: msg || 'Could not save. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full bg-[#11151C] border border-white/10 text-white rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#F5AE19] transition-colors placeholder-[#5d636e]';

  if (loading) {
    return <div className="flex items-center justify-center h-64"><FiLoader className="animate-spin text-[#F5AE19]" size={32} /></div>;
  }

  return (
    <div className="p-6 md:p-10 max-w-4xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">Site content</p>
          <h1 className="section-title text-white text-4xl md:text-5xl">Homepage</h1>
          <p className="text-[#7d838f] text-sm mt-2">Edit the homepage headline and choose what the African Cinema section shows.</p>
        </div>
        <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[#A8ADB7] hover:text-white">
          <FiExternalLink size={15} /> Open homepage
        </a>
      </div>

      {notice && (
        <div role="status" className={`flex items-start gap-2 text-sm px-4 py-3 rounded-lg mb-6 border ${
          notice.ok ? 'bg-green-500/10 border-green-500/30 text-green-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
        }`}>
          {notice.ok ? <FiCheckCircle className="mt-0.5 flex-shrink-0" /> : <FiAlertCircle className="mt-0.5 flex-shrink-0" />}
          {notice.msg}
        </div>
      )}

      <form onSubmit={save} className="space-y-8">
        {/* ── Headline ─────────────────────────────── */}
        <section className="space-y-6">
          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label htmlFor="heroHeadline" className="text-[#A8ADB7] text-xs uppercase tracking-wide">Headline</label>
              <span className={`text-[11px] tabular-nums ${form.heroHeadline.length > lim.heroHeadline ? 'text-red-400' : 'text-[#5d636e]'}`}>
                {form.heroHeadline.length}/{lim.heroHeadline}
              </span>
            </div>
            <input
              id="heroHeadline" value={form.heroHeadline} maxLength={lim.heroHeadline + 20}
              onChange={(e) => setForm((f) => ({ ...f, heroHeadline: e.target.value }))}
              placeholder={meta?.defaults.heroHeadline}
              className={inputCls}
            />
            <p className="text-[#5d636e] text-[11px] mt-1.5">Shown in large capital letters automatically — type it normally.</p>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-1.5">
              <label htmlFor="heroIntro" className="text-[#A8ADB7] text-xs uppercase tracking-wide">Line under the headline</label>
              <span className={`text-[11px] tabular-nums ${form.heroIntro.length > lim.heroIntro ? 'text-red-400' : 'text-[#5d636e]'}`}>
                {form.heroIntro.length}/{lim.heroIntro}
              </span>
            </div>
            <textarea
              id="heroIntro" rows={3} value={form.heroIntro} maxLength={lim.heroIntro + 40}
              onChange={(e) => setForm((f) => ({ ...f, heroIntro: e.target.value }))}
              placeholder={meta?.defaults.heroIntro}
              className={`${inputCls} resize-none`}
            />
          </div>

          <div>
            <p className="text-[#7d838f] text-[11px] mb-1.5">Preview</p>
            <div className="relative overflow-hidden rounded-xl ring-1 ring-white/10 bg-[radial-gradient(ellipse_70%_80%_at_80%_30%,rgba(245,174,25,0.18),transparent_60%),linear-gradient(180deg,#11151C,#080A0E)] px-6 py-8 md:px-10 md:py-10">
              <p className="font-bebas text-white text-4xl md:text-6xl leading-[0.95] uppercase break-words" style={{ letterSpacing: '0.03em' }}>
                {form.heroHeadline || meta?.defaults.heroHeadline}
              </p>
              <p className="mt-3 text-[#D5D8DE] text-sm md:text-base max-w-xl leading-relaxed">
                {form.heroIntro || meta?.defaults.heroIntro}
              </p>
              <span className="inline-flex items-center gap-1.5 mt-5 bg-[#F5AE19] text-[#080A0E] text-[11px] font-extrabold tracking-wider px-3 py-2 rounded-md">
                <FiPlay size={11} fill="currentColor" /> WATCH FREE
              </span>
            </div>
            {meta && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, heroHeadline: meta.defaults.heroHeadline, heroIntro: meta.defaults.heroIntro }))}
                className="mt-3 inline-flex items-center gap-2 px-3 py-2 border border-white/10 text-[#A8ADB7] hover:text-white rounded-lg text-xs transition-colors"
              >
                <FiRotateCcw size={13} /> Restore original headline text
              </button>
            )}
          </div>
        </section>

        {/* ── African Cinema section ───────────────── */}
        <section className="rounded-2xl bg-[#11151C] ring-1 ring-white/[0.06] p-5 md:p-6">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="w-8 h-8 rounded-lg bg-[#F5AE19]/10 ring-1 ring-[#F5AE19]/25 flex items-center justify-center text-[#F5AE19]"><FiGlobe size={15} /></span>
            <h2 className="text-white font-bold">African Cinema section</h2>
          </div>
          <p className="text-[#7d838f] text-sm mb-5">Choose which titles appear in the “African Cinema” section of the homepage.</p>

          <fieldset className="space-y-2.5">
            <legend className="sr-only">African Cinema source</legend>
            {MODE_OPTIONS.map((o) => {
              const on = form.africanMode === o.value;
              return (
                <label key={o.value} className={`flex items-start gap-3 rounded-xl px-4 py-3 cursor-pointer border transition-colors ${
                  on ? 'border-[#F5AE19]/50 bg-[#F5AE19]/[0.06]' : 'border-white/[0.08] hover:border-white/20'
                }`}>
                  <input
                    type="radio" name="africanMode" value={o.value} checked={on}
                    onChange={() => setForm((f) => ({ ...f, africanMode: o.value }))}
                    className="mt-1 accent-[#F5AE19]"
                  />
                  <span>
                    <span className={`block text-sm font-semibold ${on ? 'text-white' : 'text-[#A8ADB7]'}`}>{o.label}</span>
                    <span className="block text-[#7d838f] text-xs mt-0.5">{o.help}</span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          {form.africanMode === 'categories' && (
            <div className="mt-5">
              <div className="flex items-baseline justify-between mb-2">
                <p className="text-[#A8ADB7] text-xs uppercase tracking-wide">Categories</p>
                <span className="text-[11px] text-[#5d636e] tabular-nums">{form.africanCategories.length}/{lim.africanCategories} selected</span>
              </div>
              {categories.length === 0 ? (
                <p className="text-[#7d838f] text-sm">No categories yet. Add titles or categories first.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {categories.map((name) => {
                    const on = form.africanCategories.includes(name);
                    return (
                      <button
                        key={name} type="button" onClick={() => toggleCategory(name)} aria-pressed={on}
                        className={`px-3.5 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                          on ? 'bg-[#F5AE19] text-[#080A0E] border-[#F5AE19]' : 'text-[#A8ADB7] border-white/10 hover:text-white hover:border-white/30'
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              )}
              {noCats && <p className="text-amber-400 text-xs mt-3">Pick at least one category, or choose another option.</p>}
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit" disabled={saving || !dirty || over || empty || noCats}
            className="flex items-center gap-2 bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? <FiLoader className="animate-spin" size={16} /> : <FiSave size={16} />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          {dirty && !saving && <span className="text-[#7d838f] text-xs">Unsaved changes</span>}
        </div>
      </form>
    </div>
  );
}
