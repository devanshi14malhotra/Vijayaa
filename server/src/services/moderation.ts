/**
 * Wordlist-based content screening — the fallback when AI moderation is unavailable,
 * and a fast first pass before it.
 */

// Abuse / slurs (English, Hindi, Hinglish). Kept intentionally short and matched on word boundaries.
const ABUSE = [
  'slut', 'whore', 'bitch', 'bastard', 'fuck', 'cunt', 'retard', 'randi', 'kutiya', 'harami', 'chutiya', 'madarchod',
  'behenchod', 'bhosdi', 'gandu', 'saali', 'kamini', 'रंडी', 'कुतिया', 'हरामी', 'चूतिया',
];
const SPAM = ['buy now', 'click here', 'whatsapp me', 'earn money', 'crypto', 'investment plan', 'dm for price', 'free followers'];
const HARMFUL_MEDICAL = ['abortion pill without doctor', 'stop taking your medicine', 'cure pcos in 3 days', 'cancer cure guaranteed'];

export interface ScreenResult {
  flagged: boolean;
  reason: string | null;
}

export function wordlistScreen(text: string): ScreenResult {
  const t = text.toLowerCase();
  const words = new Set(t.split(/[^a-zऀ-ॿ]+/).filter(Boolean));
  const abuse = ABUSE.find((w) => words.has(w) || (w.length > 5 && t.includes(w)));
  if (abuse) return { flagged: true, reason: 'abusive language' };
  if (SPAM.some((s) => t.includes(s))) return { flagged: true, reason: 'looks like spam' };
  if (HARMFUL_MEDICAL.some((s) => t.includes(s))) return { flagged: true, reason: 'potentially harmful medical claim' };
  if ((t.match(/https?:\/\//g) ?? []).length > 2) return { flagged: true, reason: 'too many links' };
  return { flagged: false, reason: null };
}

/** Detects personal contact info people may accidentally post in public anonymous spaces. */
export function containsPersonalInfo(text: string): boolean {
  return /(\+91[\s-]?)?[6-9]\d{9}\b/.test(text) || /[\w.+-]+@[\w-]+\.[\w.]+/.test(text);
}
