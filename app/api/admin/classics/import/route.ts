import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from '@/lib/server/auth';
import { Content } from '@/lib/models/content';
import { ArchiveError, getClassic, identifierFromVideoUrl } from '@/lib/archive';

export const dynamic = 'force-dynamic';

/**
 * Admin: add an archive.org film as a DRAFT title.
 * Everything is re-read from archive.org here; the public-domain label is re-checked,
 * and only browser-playable MP4 files are accepted. Body: { identifier, category }
 */
export async function POST(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const identifier = String(body.identifier ?? '');
    const category = String(body.category ?? '').trim().slice(0, 100) || 'Classics';

    const urls = await Content.archiveVideoUrls();
    if (urls.some((u) => identifierFromVideoUrl(u) === identifier))
      return NextResponse.json({ message: 'This film is already on Iwacuflix.' }, { status: 409 });

    const d = await getClassic(identifier);
    if (!d.publicDomain)
      return NextResponse.json({ message: 'Not marked public domain on archive.org, so it can’t be added.' }, { status: 422 });
    if (!d.video)
      return NextResponse.json({ message: 'This item has no browser-playable MP4 video.' }, { status: 422 });

    const item = await Content.create({
      title: d.title.slice(0, 255),
      description: d.description || `${d.year ? `A ${d.year} ` : 'A '}public domain film from the Internet Archive.`,
      thumbnail: d.thumbnail,
      videoUrl: d.video.url,
      type: 'movie',
      category,
      isPublished: false,     // draft: review, then publish from Manage
      version: 'original',    // original language → Worldwide
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof ArchiveError) return NextResponse.json({ message: err.message }, { status: err.status });
    console.error('[classics import]', err);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
