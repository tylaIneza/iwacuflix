import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from '@/lib/server/auth';
import { ArchiveError, getClassic } from '@/lib/archive';

export const dynamic = 'force-dynamic';

/** Admin: details of one archive.org film (licence, playable video, description). ?id=identifier */
export async function GET(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  try {
    return NextResponse.json(await getClassic(new URL(req.url).searchParams.get('id') ?? ''));
  } catch (err) {
    const e = err as ArchiveError;
    return NextResponse.json({ message: e.message || 'Lookup failed' }, { status: e.status || 502 });
  }
}
