// Editable site text, stored as JSON in data/site-settings.json on the server
// (same persistent folder as uploads). No database involved.
import { readFile, writeFile, mkdir, rename } from 'fs/promises';
import { join } from 'path';

export interface SiteSettings {
  heroHeadline: string;
  heroIntro: string;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  heroHeadline: 'Stories Beyond Borders',
  heroIntro:
    'Discover unforgettable African stories, powerful performances, and global entertainment — all in one place.',
};

export const LIMITS = { heroHeadline: 60, heroIntro: 220 } as const;

const DIR  = join(process.cwd(), 'data');
const FILE = join(DIR, 'site-settings.json');

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const saved = JSON.parse(await readFile(FILE, 'utf8')) as Partial<SiteSettings>;
    return {
      heroHeadline: typeof saved.heroHeadline === 'string' && saved.heroHeadline.trim() ? saved.heroHeadline : DEFAULT_SETTINGS.heroHeadline,
      heroIntro:    typeof saved.heroIntro === 'string' && saved.heroIntro.trim()       ? saved.heroIntro    : DEFAULT_SETTINGS.heroIntro,
    };
  } catch {
    return { ...DEFAULT_SETTINGS }; // no file yet (or unreadable) → defaults
  }
}

/** Validates input; returns an error message, or null when valid. */
export function validateSettings(input: unknown): { value?: SiteSettings; error?: string } {
  const body = (input ?? {}) as Record<string, unknown>;
  const headline = typeof body.heroHeadline === 'string' ? body.heroHeadline.trim().replace(/\s+/g, ' ') : '';
  const intro    = typeof body.heroIntro === 'string' ? body.heroIntro.trim().replace(/\s+/g, ' ') : '';
  if (!headline) return { error: 'Headline is required.' };
  if (!intro)    return { error: 'The line under the headline is required.' };
  if (headline.length > LIMITS.heroHeadline) return { error: `Headline must be at most ${LIMITS.heroHeadline} characters.` };
  if (intro.length > LIMITS.heroIntro)       return { error: `The line under the headline must be at most ${LIMITS.heroIntro} characters.` };
  return { value: { heroHeadline: headline, heroIntro: intro } };
}

export async function saveSiteSettings(value: SiteSettings): Promise<SiteSettings> {
  await mkdir(DIR, { recursive: true });
  // Write to a temp file, then rename: readers never see a half-written file.
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2), 'utf8');
  await rename(tmp, FILE);
  return value;
}
