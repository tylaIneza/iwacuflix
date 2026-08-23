import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rateLimit';
import { Message } from '@/lib/models/message';

const EMAIL_RE   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CATEGORIES = ['general', 'copyright', 'business'];

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json(
      { message: 'Too many messages sent from this device. Please try again later.' },
      { status: 429 }
    );
  }

  try {
    const { name, email, subject, message, category, website } = await req.json();

    // Honeypot: real users never fill this hidden field in. Bots that
    // auto-fill everything trip it — pretend success, drop silently.
    if (website) {
      return NextResponse.json({ message: 'Your message has been sent. We will get back to you soon.' }, { status: 201 });
    }

    const cleanName     = String(name || '').trim();
    const cleanEmail    = String(email || '').trim();
    const cleanSubject  = String(subject || '').trim();
    const cleanMessage  = String(message || '').trim();
    const cleanCategory = CATEGORIES.includes(category) ? category : 'general';

    const errors: Record<string, string> = {};
    if (cleanName.length < 2 || cleanName.length > 150) {
      errors.name = 'Name must be between 2 and 150 characters.';
    }
    if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 255) {
      errors.email = 'Please enter a valid email address.';
    }
    if (cleanSubject.length < 3 || cleanSubject.length > 200) {
      errors.subject = 'Subject must be between 3 and 200 characters.';
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 5000) {
      errors.message = 'Message must be between 10 and 5000 characters.';
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ message: 'Please correct the errors below.', errors }, { status: 400 });
    }

    await Message.create({
      name: cleanName, email: cleanEmail, subject: cleanSubject,
      message: cleanMessage, category: cleanCategory as 'general' | 'copyright' | 'business',
    });

    return NextResponse.json({ message: 'Your message has been sent. We will get back to you soon.' }, { status: 201 });
  } catch (err) {
    console.error('Contact form error:', err);
    return NextResponse.json({ message: 'Server error. Please try again later.' }, { status: 500 });
  }
}
