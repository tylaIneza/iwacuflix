import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import Logo from './Logo';

// Only real routes and the official community link.
const WHATSAPP_URL = 'https://chat.whatsapp.com/G8Cy4xq8WxNB7NqTQA83ga?s=cl&p=i&mlu=4';
const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Explore',
    links: [
      { href: '/',             label: 'Home' },
      { href: '/?type=movie',  label: 'Movies' },
      { href: '/?type=series', label: 'Series' },
      { href: '/#genres',      label: 'Categories' },
      { href: '/list',         label: 'My List' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about-us',   label: 'About Us' },
      { href: '/contact-us', label: 'Contact' },
      { href: '/#creators',  label: 'Creators' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy-policy',       label: 'Privacy Policy' },
      { href: '/terms-and-conditions', label: 'Terms of Service' },
      { href: '/dmca',                 label: 'Copyright Policy' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#080A0E] border-t border-white/[0.06] pb-20 md:pb-0">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 pt-14 pb-10 grid grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-x-8 gap-y-10">
        <div className="col-span-2 md:col-span-1 max-w-sm">
          <Logo />
          <p className="mt-5 text-[#A8ADB7] text-sm leading-relaxed">
            Discover African stories. Enjoy entertainment beyond borders. Iwacuflix brings films and series to
            viewers everywhere — free to watch, no account required.
          </p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#25D366] hover:text-[#4be187] focus-ring rounded"
          >
            <FaWhatsapp size={18} aria-hidden="true" /> Join our WhatsApp group
          </a>
        </div>

        {COLUMNS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-4">{title}</p>
            <ul className="space-y-3">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-[#A8ADB7] hover:text-[#F5AE19] text-sm transition-colors focus-ring rounded"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/[0.06]">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 xl:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[#6b717c] text-xs">© {new Date().getFullYear()} Iwacuflix. All Rights Reserved.</p>
          <p className="text-[#6b717c] text-[0.65rem] tracking-[0.25em] uppercase">Watch • Enjoy • Be Inspired</p>
        </div>
      </div>
    </footer>
  );
}
