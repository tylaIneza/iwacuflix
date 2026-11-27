'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import { getToken, removeToken } from '@/lib/auth';
import { verifyToken } from '@/lib/api';
import { FiLoader, FiMenu } from 'react-icons/fi';
import Logo from '@/components/Logo';

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/admin') {
      setChecking(false);
      return;
    }
    const token = getToken();
    if (!token) {
      router.replace('/admin');
      return;
    }
    verifyToken(token)
      .then(() => setChecking(false))
      .catch(() => { removeToken(); router.replace('/admin'); });
  }, [pathname, router]);

  if (pathname === '/admin') return <>{children}</>;

  if (checking) {
    return (
      <div className="min-h-screen bg-[#080A0E] flex items-center justify-center">
        <FiLoader className="animate-spin text-[#F5AE19]" size={36} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080A0E] text-white">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="md:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3 border-b border-white/[0.06] bg-[#0B0E13]/95 backdrop-blur">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-[#A8ADB7] hover:text-white"
            aria-label="Open menu"
          >
            <FiMenu size={22} />
          </button>
          <Logo tagline={false} />
        </div>
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
