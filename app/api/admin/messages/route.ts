import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from '@/lib/server/auth';
import { Message } from '@/lib/models/message';

export async function GET(req: NextRequest) {
  if (!verifyRequest(req)) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(req.url);
    const items = await Message.findAll({
      ...(searchParams.get('status')   && { status:   searchParams.get('status')!   }),
      ...(searchParams.get('category') && { category: searchParams.get('category')! }),
      ...(searchParams.get('search')   && { search:   searchParams.get('search')!   }),
    });
    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
