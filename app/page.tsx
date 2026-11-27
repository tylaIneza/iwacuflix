import type { Metadata } from 'next';
import HomeView from '@/components/home/HomeView';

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

export default function HomePage() {
  return <HomeView />;
}
