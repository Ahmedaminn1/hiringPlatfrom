import type { Lang, Translate } from './i18n/lang';
import { numberLabel } from './labels';

/** "اتنشرت من ساعتين": how long a job has been up, with Arabic's own forms for one, two, a few and many. */
export function postedAgo(iso: string | null | undefined, loc: { t: Translate; lang: Lang }, now: number = Date.now()): string | null {
  const { t } = loc;
  const ms = iso ? now - new Date(iso).getTime() : NaN;
  if (!Number.isFinite(ms)) return null;
  const hours = Math.floor(Math.max(0, ms) / 3_600_000);
  if (hours < 1) return t('اتنشرت من شوية');
  const n = (value: number) => ({ n: numberLabel(value, loc) });
  if (hours === 1) return t('اتنشرت من ساعة');
  if (hours === 2) return t('اتنشرت من ساعتين');
  if (hours < 24) return hours <= 10 ? t('اتنشرت من {n} ساعات', n(hours)) : t('اتنشرت من {n} ساعة', n(hours));
  const days = Math.floor(hours / 24);
  if (days === 1) return t('اتنشرت من يوم');
  if (days === 2) return t('اتنشرت من يومين');
  if (days < 30) return days <= 10 ? t('اتنشرت من {n} أيام', n(days)) : t('اتنشرت من {n} يوم', n(days));
  const months = Math.floor(days / 30);
  if (months === 1) return t('اتنشرت من شهر');
  if (months === 2) return t('اتنشرت من شهرين');
  return months <= 10 ? t('اتنشرت من {n} شهور', n(months)) : t('اتنشرت من {n} شهر', n(months));
}
