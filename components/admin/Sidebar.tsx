'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FiGrid, FiUpload, FiList, FiLogOut, FiUsers, FiBarChart2, FiTag, FiMail, FiX, FiExternalLink, FiHome, FiArchive } from 'react-icons/fi';
import { removeToken } from '@/lib/auth';
import Logo from '@/components/Logo';

const links = [
  { href: '/admin/dashboard',   label: 'Dashboard',   icon: FiGrid },
  { href: '/admin/upload',      label: 'Upload',       icon: FiUpload },
  { href: '/admin/manage',      label: 'Manage',       icon: FiList },
  { href: '/admin/homepage',    label: 'Homepage',     icon: FiHome },
  { href: '/admin/classics',    label: 'Classics',     icon: FiArchive },
  { href: '/admin/categories',  label: 'Categories',   icon: FiTag },
  { href: '/admin/users',       label: 'Users',        icon: FiUsers },
  { href: '/admin/analytics',   label: 'Analytics',    icon: FiBarChart2 },
  { href: '/admin/messages',    label: 'Messages',     icon: FiMail },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router   = useRouter();

  const logout = () => {
    removeToken();
    router.push('/admin');
  };

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B0E13] border-r border-white/[0.06] flex flex-col h-screen transform transition-transform duration-200 ease-in-out
          md:sticky md:top-0 md:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand */}
        <div className="px-5 pt-6 pb-5 border-b border-white/[0.06] flex items-start justify-between gap-2">
          <div>
            <Logo tagline={false} />
            <span className="inline-block mt-3 text-[0.6rem] font-bold uppercase tracking-[0.25em] text-[#F5AE19] bg-[#F5AE19]/10 ring-1 ring-[#F5AE19]/25 rounded px-2 py-1">
              Admin Studio
            </span>
          </div>
          <button onClick={onClose} className="text-[#7d838f] hover:text-white md:hidden mt-1" aria-label="Close menu">
            <FiX size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 flex flex-col gap-1" aria-label="Admin">
          <p className="px-3 mb-2 text-[0.6rem] font-bold uppercase tracking-[0.25em] text-[#5d636e]">Menu</p>
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#F5AE19]/10 text-[#F5AE19]'
                    : 'text-[#A8ADB7] hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {active && <span aria-hidden="true" className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#F5AE19]" />}
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-white/[0.06] flex flex-col gap-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-semibold text-[#A8ADB7] hover:bg-white/[0.04] hover:text-white transition-colors"
          >
            <FiExternalLink size={17} />
            View site
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-semibold text-[#A8ADB7] hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <FiLogOut size={17} />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
