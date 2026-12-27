import Link from 'next/link';
import { getAdminJobs } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { applicantsLabel, dateLabel, jobStatusLabel, jobsLabel, numberLabel } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';
import { HEAD, ROW } from '../ui';
import { CompanyFilter } from './company-filter';
import { Chip, jobTone } from '../../../status-chip';
import { CompanyLogo } from '../../../me/applications/company-logo';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الوظايف — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/browse/jobs';
const COLS = 'adm-c-alljobs';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BrowseJobs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim().slice(0, 100) : '';
  const picked = typeof sp.company === 'string' && UUID.test(sp.company) ? sp.company : '';
  // The unfiltered list names the companies to pick from, so choosing one does not make the others disappear.
  const [all, jobs] = await Promise.all([
    loadForAdmin(HERE, (tk) => getAdminJobs('', '', tk)),
    loadForAdmin(HERE, (tk) => getAdminJobs(q, picked, tk)),
  ]);
  const companies = new Map<string, { name: string; count: number; hasLogo?: boolean }>();
  for (const j of all ?? []) {
    const c = companies.get(j.company_id) ?? { name: j.company_name, count: 0 };
    c.count += 1;
    c.hasLogo = j.has_logo;
    companies.set(j.company_id, c);
  }
  const logo = (companyId: string, name: string) => (
    <CompanyLogo src={`/admin/browse/logo/${companyId}`} name={name} hasLogo={companies.get(companyId)?.hasLogo ?? false} />
  );
  // Arabic and English names in one alphabetical list, each with how many jobs it has.
  const options = [...companies]
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, 'ar'))
    .map(([id, c]) => ({ id, text: `${c.name} (${numberLabel(c.count, loc)})` }));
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
          {picked ? <input type="hidden" name="company" value={picked} /> : null}
          <button type="submit" className="button secondary">
            {t('بحث')}
          </button>
        </form>
      </header>
      {options.length > 0 ? (
        <CompanyFilter action={HERE} q={q} picked={picked} label={t('الشركة')} all={t('كل الشركات')} apply={t('اعرض')} options={options} />
      ) : null}
      {!jobs ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الوظايف دلوقتي. جرب تاني.')}
        </p>
      ) : jobs.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {q || picked ? t('مفيش وظايف بالبحث ده.') : t('لسه مفيش وظايف.')}
        </p>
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
                  <div className="adm-job">
                    {logo(j.company_id, j.company_name)}
                    <div>
                      <Link href={applicants} className="adm-job-title">
                        <bdi>{j.title}</bdi>
                      </Link>
                      <span className="adm-job-meta">
                        <Link href={`/admin/companies/${j.company_id}`}>
                          <bdi>{j.company_name}</bdi>
                        </Link>
                        {' · '}
                        <bdi>{j.city}</bdi>
                      </span>
                    </div>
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
