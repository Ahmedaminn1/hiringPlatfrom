/**
 * Which way a person's own text runs, by what most of its letters are. The browser's dir="auto" goes by the first letter
 * alone, so an Arabic line that opens with "React" would jump to the left. Undefined when there is no letter to go by.
 */
export function textDir(...texts: (string | null | undefined)[]): 'rtl' | 'ltr' | undefined {
  const text = texts.filter(Boolean).join(' ');
  const arabic = text.match(/\p{Script=Arabic}/gu)?.length ?? 0;
  const latin = text.match(/\p{Script=Latin}/gu)?.length ?? 0;
  if (arabic === 0 && latin === 0) return undefined;
  // An Arabic sentence full of English product names still reads from the right.
  return arabic * 2 >= latin ? 'rtl' : 'ltr';
}

/** One point per line. A line that opens with a bullet and holds more of them ("• a • b") was pasted from a list. */
export function pointsOf(text: string): string[] {
  return text
    .split(/\r?\n/)
    .flatMap((l) => (/^\s*[•●▪]/.test(l) ? l.split(/[•●▪]/) : [l]))
    .map((l) => l.replace(/^\s*[-–•●▪*·]\s*/, '').trim())
    .filter(Boolean);
}
