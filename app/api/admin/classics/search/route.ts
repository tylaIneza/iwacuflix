import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from '@/lib/server/auth';
import { Content } from '@/lib/models/content';
import { ArchiveError, ClassicsSort, identifierFromVideoUrl, PAGE_SIZE, searchClassics } from '@/lib/archive';

export const dynamic = 'force-dynamic';

/** Admin: browse public-domain feature films on archive.org. ?q=&page=1&sort=popular|oldest|newest */
export async function GET(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  const sp = new URL(req.url).searchParams;
  const sort = (['popular', 'oldest', 'newest'].includes(sp.get('sort') ?? '') ? sp.get('sort') : 'popular') as ClassicsSort;
  const page = Math.min(500, Math.max(1, Number(sp.get('page')) || 1));
  try {
    const [res, urls] = await Promise.all([searchClassics(sp.get('q') ?? '', page, sort), Content.archiveVideoUrls()]);
    const added = new Set(urls.map(identifierFromVideoUrl).filter(Boolean));
    return NextResponse.json({
      total: res.total, page, pageSize: PAGE_SIZE,
      items: res.items.map((i) => ({ ...i, added: added.has(i.identifier) })),
    });
  } catch (err) {
    const e = err as ArchiveError;
    console.error('[classics search]', e.message);
    return NextResponse.json({ message: e.message || 'Search failed' }, { status: e.status || 502 });
  }
}
