'use client';
import { useEffect, useState } from 'react';
import { FiLoader, FiCheckCircle, FiAlertCircle, FiRotateCcw, FiSave, FiExternalLink, FiPlay } from 'react-icons/fi';
import { adminFetchSettings, adminUpdateSettings, SiteSettings, SiteSettingsResponse } from '@/lib/api';

export default function HomepageSettingsPage() {
  const [meta,    setMeta]    = useState<Omit<SiteSettingsResponse, 'settings'> | null>(null);
  const [saved,   setSaved]   = useState<SiteSettings | null>(null);
  const [form,    setForm]    = useState<SiteSettings>({ heroHeadline: '', heroIntro: '' });
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [notice,  setNotice]  = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    adminFetchSettings()
      .then(({ settings, defaults, limits }) => {
        setSaved(settings); setForm(settings); setMeta({ defaults, limits });
      })
      .catch(() => setNotice({ ok: false, msg: 'Could not load the current text.' }))
      .finally(() => setLoading(false));
  }, []);

  const dirty = !!saved && (form.heroHeadline !== saved.heroHeadline || form.heroIntro !== saved.heroIntro);
  const lim   = meta?.limits ?? { heroHeadline: 60, heroIntro: 220 };
  const over  = form.heroHeadline.length > lim.heroHeadline || form.heroIntro.length > lim.heroIntro;
  const empty = !form.heroHeadline.trim() || !form.heroIntro.trim();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setNotice(null);
    try {
      const { settings } = await adminUpdateSettings(form);
      setSaved(settings); setForm(settings);
      setNotice({ ok: true, msg: 'Saved. The homepage now shows the new text.' });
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
          <p className="text-[#7d838f] text-sm mt-2">Edit the big headline and the line under it at the top of the homepage.</p>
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

      <form onSubmit={save} className="space-y-6">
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

        {/* Live preview */}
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
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit" disabled={saving || !dirty || over || empty}
            className="flex items-center gap-2 bg-[#F5AE19] hover:bg-[#D99A13] text-[#080A0E] font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? <FiLoader className="animate-spin" size={16} /> : <FiSave size={16} />}
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          {meta && (
            <button
              type="button"
              onClick={() => setForm(meta.defaults)}
              className="flex items-center gap-2 px-4 py-2.5 border border-white/10 text-[#A8ADB7] hover:text-white rounded-lg text-sm transition-colors"
            >
              <FiRotateCcw size={14} /> Restore original text
            </button>
          )}
          {dirty && !saving && <span className="text-[#7d838f] text-xs">Unsaved changes</span>}
        </div>
      </form>
    </div>
  );
}
