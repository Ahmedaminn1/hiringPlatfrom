import Link from 'next/link';
import { getAdminJobs } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { applicantsLabel, dateLabel, jobStatusLabel, jobsLabel } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';
import { HEAD, ROW } from '../ui';
import { Chip, jobTone } from '../../../status-chip';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الوظايف — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/browse/jobs';
const COLS = 'adm-c-alljobs';

export default async function BrowseJobs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const jobs = await loadForAdmin(HERE, (tk) => getAdminJobs(q, tk));
  return (
    <main className="stitch adm-page">
      <header className="adm-head area-band">
        <div className="adm-stack">
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الوظايف')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{jobs ? jobsLabel(jobs.length, loc) : ''}</p>
        </div>
        <form action={HERE} method="get" className="adm-search" role="search">
          <label htmlFor="q" className="sr-only">
            {t('دور باسم الوظيفة أو الشركة')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            autoComplete="off"
            placeholder={t('دور باسم الوظيفة أو الشركة')}
          />
          <button type="submit" className="button secondary">
            {t('بحث')}
          </button>
        </form>
      </header>
      {!jobs ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الوظايف دلوقتي. جرب تاني.')}
        </p>
      ) : jobs.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">{q ? t('مفيش وظايف بالبحث ده.') : t('لسه مفيش وظايف.')}</p>
      ) : (
        <div>
          <div className={`${HEAD} ${COLS}`} aria-hidden="true">
            <span>{t('الوظيفة')}</span>
            <span>{t('الحالة')}</span>
            <span>{t('المتقدمين')}</span>
            <span>{t('اتضافت')}</span>
          </div>
          <ul>
            {jobs.map((j) => {
              const applicants = `/admin/companies/${j.company_id}/jobs/${j.id}?from=jobs`;
              return (
                <li key={j.id} className={`${ROW} ${COLS}`}>
                  <div className="adm-stack">
                    <Link href={applicants} className="font-title text-title-md adm-link">
                      <bdi>{j.title}</bdi>
                    </Link>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      <Link href={`/admin/companies/${j.company_id}`} className="adm-link">
                        <bdi>{j.company_name}</bdi>
                      </Link>
                      {' · '}
                      <bdi>{j.city}</bdi>
                    </span>
                  </div>
                  <span>
                    <Chip tone={jobTone(j.status)}>{t(jobStatusLabel(j.status))}</Chip>
                  </span>
                  <span>
                    <Link href={applicants} className="font-body text-body-md adm-link">
                      {j.applicants ? applicantsLabel(j.applicants, loc) : t('مفيش متقدمين')}
                    </Link>
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">{dateLabel(j.created_at, loc)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </main>
  );
}
