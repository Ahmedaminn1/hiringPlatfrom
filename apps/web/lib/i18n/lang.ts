// The site's two languages. The cookie holds the visitor's choice; no cookie means Arabic, the site's own language.
export type Lang = 'ar' | 'en';
export const LANG_COOKIE = 'lang';
export const isLang = (v: unknown): v is Lang => v === 'ar' || v === 'en';
export const dirOf = (lang: Lang): 'rtl' | 'ltr' => (lang === 'ar' ? 'rtl' : 'ltr');

/** Fills `{name}` placeholders. A placeholder with no value is left as written so a mistake is visible, not blank. */
export function fill(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export type Translate = (ar: string, vars?: Record<string, string | number>) => string;

/** The translator for one language: the Arabic text is the key, English comes from the dictionary, and a missing entry shows the Arabic. */
export function translator(lang: Lang, en: Record<string, string>): Translate {
  return (ar, vars) => fill(lang === 'en' ? (en[ar] ?? ar) : ar, vars);
}

/** Marks a text kept in a module-level constant (no language there yet): `const NETWORK = msg('…')`, then `t(NETWORK)` where it is shown. */
export const msg = (ar: string): string => ar;
