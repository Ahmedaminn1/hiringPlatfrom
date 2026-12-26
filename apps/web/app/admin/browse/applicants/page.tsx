import Link from 'next/link';
import { getApplicants } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { applicantsLabel, dateLabel, numberLabel } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';
import { HEAD, ROW } from '../ui';
import { Outcome } from '../../outcome';
import { TrashLink } from '../trash-link';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('المتقدمين — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/browse/applicants';
const COLS = 'adm-c-people';

export default async function BrowseApplicants({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const people = await loadForAdmin(HERE, (tk) => getApplicants(q, tk));
  return (
    <main className="stitch adm-page">
      <header className="adm-head area-band">
        <div className="adm-stack">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('المتقدمين')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{people ? applicantsLabel(people.length, loc) : ''}</p>
        </div>
        <form action={HERE} method="get" className="adm-search" role="search">
          <label htmlFor="q" className="sr-only">
            {t('دور باسم المتقدم')}
          </label>
          <input id="q" name="q" type="search" defaultValue={q} maxLength={100} autoComplete="off" placeholder={t('دور باسم المتقدم')} />
          <button type="submit" className="button secondary">
            {t('بحث')}
          </button>
        </form>
      </header>
      <Outcome sp={sp} done={t('المتقدم اتمسح.')} />
      {!people ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل المتقدمين دلوقتي. جرب تاني.')}
        </p>
      ) : people.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {q ? t('مفيش متقدمين بالاسم ده.') : t('محدش قدم على أي وظيفة لسه.')}
        </p>
      ) : (
        <div>
          <div className={`${HEAD} ${COLS}`} aria-hidden="true">
            <span>{t('الاسم')}</span>
            <span>{t('قدم على')}</span>
            <span>{t('آخر تقديم')}</span>
            <span />
          </div>
          <ul>
            {people.map((p) => (
              <li key={p.id} className={`${ROW} ${COLS}`}>
                <div className="adm-stack">
                  <Link href={`${HERE}/${p.id}`} className="font-title text-title-md adm-link">
                    <bdi>{p.full_name}</bdi>
                  </Link>
                  {p.city ? <span className="font-body text-body-sm text-light-on-surface-variant">{p.city}</span> : null}
                </div>
                <span className="font-body text-body-md adm-num">{t('{n} وظيفة', { n: numberLabel(p.applications_count ?? 0, loc) })}</span>
                <span className="font-body text-body-md text-light-on-surface-variant">{dateLabel(p.last_applied_at, loc)}</span>
                <TrashLink href={`${HERE}/${p.id}/delete`} label={t('امسح {name}', { name: p.full_name })} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
