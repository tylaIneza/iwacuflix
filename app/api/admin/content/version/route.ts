import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from '@/lib/server/auth';
import { Content } from '@/lib/models/content';

/** Bulk: mark many titles as Agasobanuye / Original (or clear). */
export async function PUT(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  try {
    const { ids, version, translator } = await req.json();
    if (!Array.isArray(ids) || ids.length === 0) return NextResponse.json({ message: 'Select at least one title' }, { status: 400 });
    if (ids.length > 500) return NextResponse.json({ message: 'Too many titles at once (max 500)' }, { status: 400 });
    if (version !== 'agasobanuye' && version !== 'original' && version !== null)
      return NextResponse.json({ message: 'Unknown version' }, { status: 400 });
    const updated = await Content.setVersionMany(ids.map(String), version, translator);
    return NextResponse.json({ updated });
  } catch (err) {
    console.error('[content version PUT]', err);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
