import Link from 'next/link';
import { CardSlider } from '../card-slider';
import { MIcon } from '../material-icons';
import { getLangAndT } from '../../lib/i18n/server';
import { numberLabel } from '../../lib/labels';
import { CVPRO, MARKET_SALARIES } from '../../lib/market-salaries';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('رواتب السوق — وظفني') };
}

export default async function Salaries() {
  const loc = await getLangAndT();
  const { t } = loc;
  const rangeLabel = ([a, b]: [number, number]) => t('من {a} إلى {b}', { a: numberLabel(a, loc), b: numberLabel(b, loc) });
  const top = Math.max(...MARKET_SALARIES.map((r) => r.mid[1]));
  const cards = [...MARKET_SALARIES].sort((a, b) => b.mid[1] - a.mid[1]);
  const pct = (n: number) => `${Math.round((n / top) * 100)}%`;
  return (
    <main id="salaries" className="stitch flex-1">
      <section className="pro-band">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md max-w-2xl">
          <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start">
            <MIcon name="insights" size={16} />
            {t('رواتب السوق في مصر (تقريبية)')}
          </span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface">
            {t('اعرف المرتب المتوقع قبل ما تفاوض')}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            {t('بالجنيه في الشهر، من أدلة مرتبات عامة على النت. تقديرات للاسترشاد وتختلف من مصدر للتاني.')}
          </p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-xl">
        <CardSlider>
          <ul>
            {cards.map((r) => (
              <li key={r.title}>
                <article className="pro-salary">
                  <header>
                    <h2>
                      <bdi>{r.title}</bdi>
                    </h2>
                    <span>{r.source === CVPRO ? t('صافي') : t('قبل الضرايب')}</span>
                  </header>
                  <div className="pro-salary-figure">
                    <p>
                      {t('خبرة متوسطة')} · {t('جنيه في الشهر')}
                    </p>
                    <strong>{rangeLabel(r.mid)}</strong>
                  </div>
                  <dl>
                    {(
                      [
                        ['junior', t('مبتدئ'), r.junior],
                        ['mid', t('متوسط'), r.mid],
                      ] as const
                    ).map(([level, label, range]) => (
                      <div key={level} className={`pro-salary-${level}`}>
                        <dt>{label}</dt>
                        <dd className="pro-salary-bar" aria-hidden="true">
                          <i style={{ insetInlineStart: pct(range[0]), inlineSize: pct(range[1] - range[0]) }} />
                        </dd>
                        <dd>{rangeLabel(range)}</dd>
                      </div>
                    ))}
                  </dl>
                  <footer>
                    <a href={r.source.href} target="_blank" rel="noopener noreferrer">
                      {r.source.name}
                    </a>
                    <Link href={`/jobs?q=${encodeURIComponent(r.title.split(' ')[0] ?? r.title)}`}>
                      {t('شوف الوظايف')}
                      <MIcon name="arrow_back" size={16} className="turns" />
                    </Link>
                  </footer>
                </article>
              </li>
            ))}
          </ul>
        </CardSlider>
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface">{t('جدول مقارنة الرواتب حسب الخبرة')}</h2>
            <span className="font-label text-label-md text-light-on-surface-variant">{t('بالجنيه في الشهر')}</span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
            <table className="pro-table w-full text-right border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  {[t('الوظيفة'), t('مبتدئ (ج.م)'), t('خبرة متوسطة (ج.م)'), t('المصدر'), t('الوظايف المفتوحة')].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3.5 font-label text-label-md text-light-on-surface-variant">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {MARKET_SALARIES.map((r) => (
                  <tr key={r.title}>
                    <td className="px-4 py-3.5 font-title text-title-md text-light-on-surface">
                      <bdi>{r.title}</bdi>
                    </td>
                    <td
                      data-label={t('مبتدئ (ج.م)')}
                      className="px-4 py-3.5 font-body text-body-md text-light-on-surface-variant tabular-nums"
                    >
                      {rangeLabel(r.junior)}
                    </td>
                    <td
                      data-label={t('خبرة متوسطة (ج.م)')}
                      className="px-4 py-3.5 font-label text-label-lg text-light-primary tabular-nums"
                    >
                      {rangeLabel(r.mid)}
                    </td>
                    <td data-label={t('المصدر')} className="px-4 py-3.5 font-label text-label-md">
                      <a
                        className="inline-flex items-center min-h-[44px] text-light-primary underline"
                        href={r.source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {r.source.name}
                      </a>
                    </td>
                    <td data-label={t('الوظايف المفتوحة')} className="px-4 py-3.5">
                      <Link
                        className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
                        href={`/jobs?q=${encodeURIComponent(r.title.split(' ')[0] ?? r.title)}`}
                      >
                        {t('شوف الوظايف')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('المصدرين مش على نفس الأساس: CVProMaker صافي بعد الضرايب، و mafeshsho8l قبل الضرايب والتأمينات.')}
          </p>
        </section>
      </section>
    </main>
  );
}
