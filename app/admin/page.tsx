'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/api';
import { setToken, isLoggedIn } from '@/lib/auth';
import Logo from '@/components/Logo';
import { FiLoader, FiAlertCircle, FiMail, FiLock, FiEye, FiEyeOff, FiArrowLeft, FiFilm, FiBarChart2, FiShield } from 'react-icons/fi';

const HIGHLIGHTS = [
  { icon: FiFilm,      text: 'Publish movies and series in minutes' },
  { icon: FiBarChart2, text: 'Follow what your audience is watching' },
  { icon: FiShield,    text: 'Secure, admin-only access' },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    if (isLoggedIn()) router.replace('/admin/dashboard');
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      setToken(data.token);
      router.push('/admin/dashboard');
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Login failed. Check your credentials.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    'w-full bg-[#11151C] border border-white/10 text-white rounded-xl pl-10 pr-3 py-3 text-sm outline-none focus:border-[#F5AE19]/70 focus:ring-2 focus:ring-[#F5AE19]/15 transition-all placeholder-[#5d636e]';

  return (
    <div className="min-h-screen bg-[#080A0E] grid lg:grid-cols-[1.1fr_1fr]">
      {/* ── Brand panel (large screens) ─────────────────── */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 xl:p-16 border-r border-white/[0.06] bg-[radial-gradient(ellipse_80%_60%_at_20%_10%,rgba(245,174,25,0.16),transparent_60%),radial-gradient(ellipse_60%_60%_at_90%_100%,rgba(217,154,19,0.10),transparent_60%),linear-gradient(160deg,#11151C,#080A0E)]">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[repeating-linear-gradient(90deg,#F5AE19_0_28px,transparent_28px_36px,#D99A13_36px_44px,transparent_44px_56px)] opacity-70" />
        {/* Film-frame motif */}
        <div aria-hidden="true" className="absolute -right-16 top-1/2 -translate-y-1/2 flex flex-col gap-4 rotate-[-8deg] opacity-60">
          {[0, 1, 2, 3].map((r) => (
            <div key={r} className="flex gap-4" style={{ transform: `translateX(${r * 36}px)` }}>
              {[0, 1, 2].map((c) => (
                <div key={c} className="w-36 aspect-video rounded-lg border border-[#F5AE19]/20 bg-[#F5AE19]/[0.03]" />
              ))}
            </div>
          ))}
        </div>

        <Logo />

        <div className="relative max-w-md">
          <p className="eyebrow mb-4">Admin Studio</p>
          <h2 className="section-title text-white text-6xl xl:text-7xl">Bring stories to the world.</h2>
          <ul className="mt-8 space-y-3">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[#A8ADB7] text-sm">
                <span className="w-8 h-8 rounded-lg bg-[#F5AE19]/10 ring-1 ring-[#F5AE19]/25 flex items-center justify-center text-[#F5AE19]">
                  <Icon size={15} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-[#5d636e] text-[0.65rem] tracking-[0.3em] uppercase">Watch • Enjoy • Be Inspired</p>
      </aside>

      {/* ── Sign-in ──────────────────────────────────────── */}
      <main className="flex flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex justify-center mb-10"><Logo /></div>

          <p className="eyebrow mb-2">Admin portal</p>
          <h1 className="text-white text-3xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="text-[#A8ADB7] text-sm mt-2 mb-8">Sign in to manage Iwacuflix content.</p>

          {error && (
            <div role="alert" className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-3.5 py-3 rounded-xl mb-5">
              <FiAlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="text-[#A8ADB7] text-xs font-semibold uppercase tracking-[0.15em] block mb-2">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d636e]" size={16} aria-hidden="true" />
                <input
                  id="email" type="email" autoComplete="username" required
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@iwacuflix.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="text-[#A8ADB7] text-xs font-semibold uppercase tracking-[0.15em] block mb-2">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d636e]" size={16} aria-hidden="true" />
                <input
                  id="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" required
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-11`}
                />
                <button
                  type="button" onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#7d838f] hover:text-white rounded-lg"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-gold w-full mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? <><FiLoader className="animate-spin" size={16} /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          <Link href="/" className="mt-10 inline-flex items-center gap-1.5 text-[#7d838f] hover:text-white text-sm">
            <FiArrowLeft size={14} /> Back to Iwacuflix
          </Link>
        </div>
      </main>
    </div>
  );
}
