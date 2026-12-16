import Link from 'next/link';
import { ApiError } from '../../lib/api';
import { getMyLogo, listCompanyJobs, unwrapForCompanyPage, type CompanyJob } from '../../lib/company';
import { EMPLOYER_PROBLEMS } from '../../lib/employer-problems';
import { jobStatusLabel, numberLabel } from '../../lib/labels';
import { requireStaffToken } from '../../lib/staff-session';
import { staffLogoutAction } from './actions';
import { getLangAndT } from '../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('وظايف الشركة — وظفني') };
}

const STATUSES = ['draft', 'pending_review', 'published', 'paused', 'closed'];

export default async function EmployerJobs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const status = typeof sp.status === 'string' && STATUSES.includes(sp.status) ? sp.status : undefined;
  const here = status ? `/employer?status=${status}` : '/employer';
  const token = await requireStaffToken(here);

  let jobs: CompanyJob[] | null = null;
  try {
    jobs = unwrapForCompanyPage(await listCompanyJobs(token, status), here);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'company_jobs_load_failed', reason: e.message, status: e.status }));
  }
  // The owner is reminded once, until the company has a logo. A failure here only hides the reminder.
  const needsLogo = await getMyLogo(token).then(
    (logo) => logo.ok && logo.data.can_edit && !logo.data.has_logo,
    () => false,
  );
  const problemKey = typeof sp.problem === 'string' ? EMPLOYER_PROBLEMS[sp.problem] : undefined;
  const problem = problemKey ? t(problemKey) : undefined;

  return (
    <main>
      <h1>{t('وظايف الشركة')}</h1>
      {needsLogo ? (
        <p className="logo-reminder">
          <span className="logo-reminder-icon" aria-hidden="true">
            ★
          </span>
          <span>{t('ارفع شعار شركتك عشان يظهر على إعلاناتك.')}</span>
          <Link className="button" href="/employer/logo">
            {t('ارفع شعارك')}
          </Link>
        </p>
      ) : null}
      {problem ? (
        <p className="error" role="alert">
          {problem}
        </p>
      ) : null}
      <p>
        <Link className="button" href="/employer/jobs/new">
          {t('وظيفة جديدة')}
        </Link>
      </p>
      <nav className="filters" aria-label={t('فلتر الحالة')}>
        <Link href="/employer" aria-current={status ? undefined : 'page'}>
          {t('الكل')}
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/employer?status=${s}`} aria-current={status === s ? 'page' : undefined}>
            {t(jobStatusLabel(s))}
          </Link>
        ))}
      </nav>
      {!jobs ? (
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمّل الوظايف دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href={here}>
            {t('حاول تاني')}
          </Link>
        </section>
      ) : jobs.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{status ? t('مفيش وظايف بالحالة دي.') : t('لسه معندكش وظايف.')}</p>
        </section>
      ) : (
        <ul className="jobs" aria-label={t('وظايف الشركة')}>
          {jobs.map((j) => (
            <li key={j.id} className="job">
              <h2>
                <Link href={`/employer/jobs/${j.id}`}>{j.title}</Link>
              </h2>
              <p className="status">{t(jobStatusLabel(j.status))}</p>
              <p className="facts">{j.city}</p>
              {j.counts?.applications !== undefined ? (
                <p className="facts">{t('المتقدمين: {n}', { n: numberLabel(j.counts.applications, loc) })}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <form action={staffLogoutAction}>
        <button className="button secondary" type="submit">
          {t('خروج')}
        </button>
      </form>
    </main>
  );
}
