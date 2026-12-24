import type { Lang, Translate } from './i18n/lang';
import { numberLabel } from './labels';

type Period = { from: string; to?: string | null };

/** "2025-09" as a count of months; null for anything else a person or a CV reader may have left there. */
function monthIndex(m: string): number | null {
  const found = /^(\d{4})-(0[1-9]|1[0-2])/.exec(m);
  return found ? Number(found[1]) * 12 + Number(found[2]) - 1 : null;
}

function span(p: Period, now: Date): [number, number] | null {
  const today = now.getUTCFullYear() * 12 + now.getUTCMonth();
  const from = monthIndex(p.from);
  const to = p.to ? monthIndex(p.to) : today;
  return from === null || to === null || to < from || from > today ? null : [from, Math.min(to, today)];
}

/** Months covered by these jobs, first and last month included. Months in two jobs at once count once. */
export function monthsWorked(periods: Period[], now: Date = new Date()): number {
  const spans = periods
    .map((p) => span(p, now))
    .filter((s) => s !== null)
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let counted = -1;
  for (const [from, to] of spans) {
    const start = Math.max(from, counted + 1);
    if (to >= start) total += to - start + 1;
    counted = Math.max(counted, to);
  }
  return total;
}

/** "سنتين و٦ شهور", with Arabic's own forms for one, two, a few and many. Null when there is nothing to count. */
export function lengthLabel(months: number, loc: { t: Translate; lang: Lang }): string | null {
  if (months < 1) return null;
  const { t } = loc;
  const n = (value: number) => ({ n: numberLabel(value, loc) });
  const y = Math.floor(months / 12);
  const m = months % 12;
  const years = y === 0 ? null : y === 1 ? t('سنة') : y === 2 ? t('سنتين') : y <= 10 ? t('{n} سنين', n(y)) : t('{n} سنة', n(y));
  const rest = m === 0 ? null : m === 1 ? t('شهر') : m === 2 ? t('شهرين') : m <= 10 ? t('{n} شهور', n(m)) : t('{n} شهر', n(m));
  return years && rest ? t('{years} و{months}', { years, months: rest }) : (years ?? rest);
}
