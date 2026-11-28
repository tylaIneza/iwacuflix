import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from '@/lib/server/auth';
import { DEFAULT_SETTINGS, LIMITS, getSiteSettings, saveSiteSettings, validateSettings } from '@/lib/siteSettings';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ settings: await getSiteSettings(), defaults: DEFAULT_SETTINGS, limits: LIMITS });
}

export async function PUT(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  try {
    const { value, error } = validateSettings(await req.json());
    if (error || !value) return NextResponse.json({ message: error }, { status: 400 });
    return NextResponse.json({ settings: await saveSiteSettings(value) });
  } catch (err) {
    console.error('[settings PUT]', err);
    return NextResponse.json({ message: 'Could not save settings' }, { status: 500 });
  }
}
