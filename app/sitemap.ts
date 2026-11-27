import type { MetadataRoute } from 'next';
import { Content } from '@/lib/models/content';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

// Generated on request (not at build time, when the database may be unreachable),
// then cached for an hour.
export const dynamic = 'force-dynamic';
export const revalidate = 3600;

const STATIC_PATHS: { path: string; priority: number }[] = [
  { path: '/',                     priority: 1 },
  { path: '/about-us',             priority: 0.5 },
  { path: '/contact-us',           priority: 0.4 },
  { path: '/privacy-policy',       priority: 0.2 },
  { path: '/terms-and-conditions', priority: 0.2 },
  { path: '/dmca',                 priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    priority,
  }));

  // Published titles, read-only, via the existing content model.
  try {
    const items = (await Content.findAll({ isPublished: true, limit: 200 })) as
      { _id: string; updatedAt?: Date | string; createdAt?: Date | string }[];
    for (const c of items) {
      entries.push({
        url: `${SITE_URL}/watch/${c._id}`,
        lastModified: c.updatedAt ?? c.createdAt,
        priority: 0.6,
      });
    }
  } catch {
    /* database unavailable — static entries only */
  }

  return entries;
}
