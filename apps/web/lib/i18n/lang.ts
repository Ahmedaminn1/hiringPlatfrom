// The site's two languages. The cookie holds the visitor's choice; no cookie means Arabic, the site's own language.
export type Lang = 'ar' | 'en';
export const LANG_COOKIE = 'lang';
export const isLang = (v: unknown): v is Lang => v === 'ar' || v === 'en';
export const dirOf = (lang: Lang): 'rtl' | 'ltr' => (lang === 'ar' ? 'rtl' : 'ltr');

const ARABIC_DIGITS = new Intl.NumberFormat('ar-EG');

/**
 * Fills `{name}` placeholders. A placeholder with no value is left as written so a mistake is visible, not blank. A number
 * in an Arabic sentence is written in Arabic digits, like the dates and prices around it.
 */
export function fill(text: string, vars?: Record<string, string | number>, lang: Lang = 'ar'): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = vars[k];
    if (v === undefined) return m;
    return typeof v === 'number' && lang === 'ar' ? ARABIC_DIGITS.format(v) : String(v);
  });
}

/**
 * The numbers written inside an Arabic sentence, in Arabic digits. What people type or read in Latin stays: a phone number,
 * a date, an address, and the example after "زي".
 */
export const arabicDigits = (text: string): string =>
  text.replace(/(زي )?([\w@./:+-]*\d[\w@]*)/g, (all: string, example: string | undefined, token: string) =>
    !example && /^\d{1,4}$/.test(token) ? token.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'.charAt(Number(d))) : all,
  );

export type Translate = (ar: string, vars?: Record<string, string | number>) => string;

/** The translator for one language: the Arabic text is the key, English comes from the dictionary, and a missing entry shows the Arabic. */
export function translator(lang: Lang, en: Record<string, string>): Translate {
  return (ar, vars) => fill(lang === 'en' ? (en[ar] ?? ar) : arabicDigits(ar), vars, lang);
}

/** Marks a text kept in a module-level constant (no language there yet): `const NETWORK = msg('…')`, then `t(NETWORK)` where it is shown. */
export const msg = (ar: string): string => ar;
