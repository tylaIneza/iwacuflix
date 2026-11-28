// Editable site settings, stored as JSON in data/site-settings.json on the server
// (same persistent folder as uploads). No database involved.
import { readFile, writeFile, mkdir, rename } from 'fs/promises';
import { join } from 'path';

/** How the homepage "African Cinema" section picks its titles. */
export type AfricanMode = 'auto' | 'categories' | 'hidden';

export interface SiteSettings {
  heroHeadline: string;
  heroIntro: string;
  africanMode: AfricanMode;
  /** Used when africanMode is 'categories'. */
  africanCategories: string[];
}

export const DEFAULT_SETTINGS: SiteSettings = {
  heroHeadline: 'Stories Beyond Borders',
  heroIntro:
    'Discover unforgettable African stories, powerful performances, and global entertainment — all in one place.',
  africanMode: 'auto',
  africanCategories: [],
};

export const LIMITS = { heroHeadline: 60, heroIntro: 220, africanCategories: 10 } as const;
const MODES: AfricanMode[] = ['auto', 'categories', 'hidden'];

const DIR  = join(process.cwd(), 'data');
const FILE = join(DIR, 'site-settings.json');

const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v : fallback);
const cleanList = (v: unknown) =>
  Array.isArray(v)
    ? Array.from(new Set(v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter((x) => x && x.length <= 100)))
    : [];

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const saved = JSON.parse(await readFile(FILE, 'utf8')) as Partial<SiteSettings>;
    return {
      heroHeadline:      text(saved.heroHeadline, DEFAULT_SETTINGS.heroHeadline),
      heroIntro:         text(saved.heroIntro, DEFAULT_SETTINGS.heroIntro),
      africanMode:       MODES.includes(saved.africanMode as AfricanMode) ? (saved.africanMode as AfricanMode) : 'auto',
      africanCategories: cleanList(saved.africanCategories).slice(0, LIMITS.africanCategories),
    };
  } catch {
    return { ...DEFAULT_SETTINGS }; // no file yet (or unreadable) → defaults
  }
}

/** Validates input; returns the cleaned value or an error message. */
export function validateSettings(input: unknown): { value?: SiteSettings; error?: string } {
  const body = (input ?? {}) as Record<string, unknown>;
  const headline = typeof body.heroHeadline === 'string' ? body.heroHeadline.trim().replace(/\s+/g, ' ') : '';
  const intro    = typeof body.heroIntro === 'string' ? body.heroIntro.trim().replace(/\s+/g, ' ') : '';
  const mode     = (body.africanMode ?? 'auto') as AfricanMode;
  const cats     = cleanList(body.africanCategories);

  if (!headline) return { error: 'Headline is required.' };
  if (!intro)    return { error: 'The line under the headline is required.' };
  if (headline.length > LIMITS.heroHeadline) return { error: `Headline must be at most ${LIMITS.heroHeadline} characters.` };
  if (intro.length > LIMITS.heroIntro)       return { error: `The line under the headline must be at most ${LIMITS.heroIntro} characters.` };
  if (!MODES.includes(mode)) return { error: 'Unknown African Cinema option.' };
  if (mode === 'categories' && cats.length === 0) return { error: 'Choose at least one category for the African Cinema section.' };
  if (cats.length > LIMITS.africanCategories) return { error: `Choose at most ${LIMITS.africanCategories} categories.` };

  return { value: { heroHeadline: headline, heroIntro: intro, africanMode: mode, africanCategories: cats } };
}

export async function saveSiteSettings(value: SiteSettings): Promise<SiteSettings> {
  await mkdir(DIR, { recursive: true });
  // Write to a temp file, then rename: readers never see a half-written file.
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2), 'utf8');
  await rename(tmp, FILE);
  return value;
}
