import Link from 'next/link';
import { getApplicants } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { dateLabel, numberLabel } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('المتقدمين — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/browse/applicants';

export default async function BrowseApplicants({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const people = await loadForAdmin(HERE, (tk) => getApplicants(q, tk));
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <header className="flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('المتقدمين')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('كل واحد قدّم على وظيفة واحدة على الأقل.')}</p>
        </div>
        <form action={HERE} method="get" className="flex items-center gap-gutter-sm" role="search">
          <label htmlFor="q" className="sr-only">
            {t('دوّر باسم المتقدم')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            autoComplete="off"
            placeholder={t('دوّر باسم المتقدم')}
            className="min-w-[14rem] rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2"
          />
          <button type="submit" className="button secondary">
            {t('بحث')}
          </button>
        </form>
      </header>
      {!people ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل المتقدمين دلوقتي. جرّب تاني.')}
        </p>
      ) : people.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {q ? t('مفيش متقدمين بالاسم ده.') : t('محدش قدّم على أي وظيفة لسه.')}
        </p>
      ) : (
        <ul className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
          {people.map((p) => (
            <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-gutter-sm py-gutter-sm">
              <div className="flex flex-col">
                <Link href={`${HERE}/${p.id}`} className="font-title text-title-md text-light-primary hover:underline">
                  {p.full_name}
                </Link>
                {p.city ? <span className="font-body text-body-sm text-light-on-surface-variant">{p.city}</span> : null}
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                {t('قدّم على {n} وظيفة', { n: numberLabel(p.applications_count, loc) })} ·{' '}
                {t('آخر تقديم {date}', { date: dateLabel(p.last_applied_at, loc) ?? '' })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
