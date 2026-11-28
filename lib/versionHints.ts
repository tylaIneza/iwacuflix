// Helpers for sorting titles into Agasobanuye / Original in the admin.

/**
 * Guess a translator from title conventions like "Movie Name By P.K" or "… by Rocky".
 * Only a suggestion: the admin always confirms.
 */
const COMMON = new Set([
  'me','you','us','him','her','them','it','my','your','the','a','an','day','night','design','default',
  'chance','accident','force','fire','blood','faith','heart','nature','choice','dawn','midnight','moonlight',
]);

export function suggestTranslator(title: string): string | null {
  const m = title.trim().match(/\bby\s+([A-Za-z][\w.'’-]*(?:\s+[A-Za-z][\w.'’-]*)?)\s*$/i);
  if (!m) return null;
  const name = m[1].trim();
  // Skip ordinary English endings ("Stand By Me", "Day by Day", "Gone by Night"…).
  if (COMMON.has(name.split(/\s+/)[0].toLowerCase())) return null;
  return name.length >= 2 && name.length <= 40 ? name : null;
}

export const VERSION_LABEL: Record<string, string> = {
  agasobanuye: 'Agasobanuye',
  original: 'Worldwide',
};
