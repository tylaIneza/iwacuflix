import type { Metadata } from 'next';
import HomeView from '@/components/home/HomeView';
import { getSiteSettings } from '@/lib/siteSettings';

// Render per request: the homepage switches views via ?type= / ?category= / ?q=,
// and a statically prerendered "/" makes the client router ignore links back to
// plain "/" (Next 16 production builds).
export const dynamic = 'force-dynamic';

const TITLE = 'Iwacuflix | Discover African Movies and Global Entertainment';
const DESCRIPTION =
  'Discover African cinema, independent films, and unforgettable entertainment on Iwacuflix. Explore stories, discover creators, and watch free.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/',
    type: 'website',
    siteName: 'Iwacuflix',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default async function HomePage() {
  // Headline text editable in Admin → Homepage.
  const s = await getSiteSettings();
  return (
    <HomeView
      headline={s.heroHeadline}
      intro={s.heroIntro}
      africanMode={s.africanMode}
      africanCategories={s.africanCategories}
    />
  );
}
