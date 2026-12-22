import type { ReactNode } from 'react';

// Marks the searched words inside a text, reading Arabic spellings the way the search does (the API's rules).

// Written as escapes: these are letters to compare, not texts of the site. Hamza and madda forms of alef read as alef,
// alef maqsura as yeh, teh marbuta as heh. PREFIXES are the article and "and" that may sit before a word.
const SAME: Record<string, string> = {
  '\u0623': '\u0627',
  '\u0625': '\u0627',
  '\u0622': '\u0627',
  '\u0649': '\u064A',
  '\u0629': '\u0647',
};
/** Diacritics and the stretching stroke, which the search ignores. */
const ignored = (c: string) => c.charCodeAt(0) === 0x640 || (c.charCodeAt(0) >= 0x64b && c.charCodeAt(0) <= 0x652);
const LETTER = /[\p{L}\p{N}\p{M}+#%_]/u;
const PREFIXES = ['', '\u0627\u0644', '\u0648\u0627\u0644', '\u0628\u0627\u0644', '\u0644\u0644', '\u0648'];

/** The text as it is compared, and where each of its characters sits in the original. */
function plain(text: string) {
  let out = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!.toLowerCase();
    if (ignored(c)) continue;
    out += SAME[c] ?? c;
    at.push(i);
  }
  return { out, at };
}

export function highlight(text: string, q: string | null | undefined): ReactNode {
  const words = plain(q ?? '')
    .out.split(/[^\p{L}\p{N}+#%_]+/u)
    .filter(Boolean);
  if (!words.length) return text;
  const { out, at } = plain(text);
  const spans: [number, number][] = [];
  for (const word of words) {
    for (let i = out.indexOf(word); i !== -1; i = out.indexOf(word, i + 1)) {
      const starts = PREFIXES.some((p) => {
        const from = i - p.length;
        return from >= 0 && out.startsWith(p, from) && (from === 0 || !LETTER.test(out[from - 1]!));
      });
      if (starts) spans.push([at[i]!, at[i + word.length - 1]! + 1]);
    }
  }
  if (!spans.length) return text;
  spans.sort((a, b) => a[0] - b[0]);
  const parts: ReactNode[] = [];
  let done = 0;
  for (const [from, to] of spans) {
    if (to <= done) continue;
    const begin = Math.max(from, done);
    parts.push(
      text.slice(done, begin),
      <mark key={begin} className="found">
        {text.slice(begin, to)}
      </mark>,
    );
    done = to;
  }
  parts.push(text.slice(done));
  return parts;
}
