import Link from 'next/link';
import { MIcon } from '../material-icons';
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

  const sum = (f: (j: CompanyJob) => number) => (jobs ?? []).reduce((n, j) => n + f(j), 0);
  const active = (jobs ?? []).filter((j) => j.status === 'published').length;
  const inReview = (jobs ?? []).filter((j) => j.status === 'pending_review').length;
  const applicants = sum((j) => Object.values(j.counts ?? {}).reduce((n, v) => n + v, 0));
  const shortlisted = sum((j) => j.counts?.shortlisted ?? 0);
  const card = 'rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm';
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('وظايف الشركة')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('الوظايف النشطة والمتقدمين وحالة كل وظيفة.')}</p>
        </div>
        <Link
          href="/employer/jobs/new"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg min-h-[44px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
        >
          <MIcon name="add" size={18} />
          {t('وظيفة جديدة')}
        </Link>
      </div>
      {needsLogo ? (
        <p className="flex flex-wrap items-center gap-gutter-sm rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md">
          <span>{t('ارفع شعار شركتك عشان يظهر على إعلاناتك.')}</span>
          <Link className="font-label text-label-lg underline inline-flex items-center min-h-[44px]" href="/employer/logo">
            {t('ارفع شعارك')}
          </Link>
        </p>
      ) : null}
      {problem ? (
        <p className="error" role="alert">
          {problem}
        </p>
      ) : null}
      {jobs && !status ? (
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md" aria-label={t('الأرقام')}>
          <div className="relative overflow-hidden rounded-xl bg-light-primary text-light-on-primary p-gutter-lg flex flex-col gap-gutter-sm">
            <dt className="font-label text-label-md">{t('الوظايف النشطة')}</dt>
            <dd className="font-headline text-display-lg-mobile leading-none tabular-nums">{numberLabel(active, loc)}</dd>
            {inReview > 0 ? (
              <dd className="font-label text-label-sm text-light-secondary-container">
                {t('{n} قيد المراجعة', { n: numberLabel(inReview, loc) })}
              </dd>
            ) : null}
          </div>
          <div className={card}>
            <dt className="font-label text-label-md text-light-on-surface-variant">{t('إجمالي المتقدمين')}</dt>
            <dd className="font-headline text-display-lg-mobile leading-none tabular-nums text-light-on-surface">
              {numberLabel(applicants, loc)}
            </dd>
          </div>
          <div className={card}>
            <dt className="font-label text-label-md text-light-on-surface-variant">{t('القايمة المختصرة')}</dt>
            <dd className="font-headline text-display-lg-mobile leading-none tabular-nums text-light-on-surface">
              {numberLabel(shortlisted, loc)}
            </dd>
          </div>
        </dl>
      ) : null}
      <nav className="flex flex-wrap gap-gutter-xs" aria-label={t('فلتر الحالة')}>
        {[
          { key: '', href: '/employer', label: t('الكل') },
          ...STATUSES.map((x) => ({ key: x, href: `/employer?status=${x}`, label: t(jobStatusLabel(x)) })),
        ].map((f) => (
          <Link
            key={f.key}
            href={f.href}
            aria-current={(status ?? '') === f.key ? 'page' : undefined}
            className={`inline-flex items-center min-h-[44px] px-4 rounded-full font-label text-label-md ${(status ?? '') === f.key ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'}`}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {!jobs ? (
        <section
          className="rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col items-start gap-gutter-md"
          role="alert"
        >
          <p>{t('مقدرناش نحمّل الوظايف دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href={here}>
            {t('حاول تاني')}
          </Link>
        </section>
      ) : jobs.length === 0 ? (
        <section className="rounded-lg border border-light-outline-variant p-gutter-lg" aria-live="polite">
          <p>{status ? t('مفيش وظايف بالحالة دي.') : t('لسه معندكش وظايف.')}</p>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md" aria-label={t('وظايف الشركة')}>
          <div className="w-full overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
            <table className="w-full text-right border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  {[t('المسمى الوظيفي'), t('الحالة'), t('المتقدمين'), t('القايمة المختصرة'), t('إجراء')].map((h) => (
                    <th key={h} scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-light-surface-container-low">
                    <td className="px-gutter-lg py-4 font-title text-title-md text-light-on-surface">
                      <Link href={`/employer/jobs/${j.id}`} className="inline-flex items-center min-h-[44px] hover:text-light-primary">
                        {j.title}
                      </Link>
                      <p className="font-label text-label-sm text-light-on-surface-variant">{j.city}</p>
                    </td>
                    <td className="px-gutter-lg py-4">
                      <span
                        className={`px-3 py-1 rounded-full font-label text-label-sm ${j.status === 'published' ? 'bg-light-secondary-container text-light-on-secondary-container' : 'bg-light-surface-container-high text-light-on-surface-variant'}`}
                      >
                        {t(jobStatusLabel(j.status))}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-4 font-body text-body-md tabular-nums">
                      {numberLabel(
                        Object.values(j.counts ?? {}).reduce((n, v) => n + v, 0),
                        loc,
                      )}
                    </td>
                    <td className="px-gutter-lg py-4 font-body text-body-md tabular-nums">
                      {(j.counts?.shortlisted ?? 0) > 0 ? (
                        <Link
                          href={`/employer/jobs/${j.id}/shortlist`}
                          className="inline-flex items-center min-h-[44px] min-w-[44px] justify-center font-label text-label-lg text-light-primary underline"
                        >
                          {numberLabel(j.counts?.shortlisted ?? 0, loc)}
                        </Link>
                      ) : (
                        numberLabel(0, loc)
                      )}
                    </td>
                    <td className="px-gutter-lg py-4">
                      <Link
                        href={['draft', 'pending_review'].includes(j.status) ? `/employer/jobs/${j.id}/edit` : `/employer/jobs/${j.id}`}
                        className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
                      >
                        {['draft', 'pending_review'].includes(j.status) ? t('تعديل') : t('عرض الوظيفة')}
                      </Link>
                      {['draft', 'pending_review'].includes(j.status) ? null : (
                        <Link
                          href={`/employer/jobs/${j.id}/shortlist`}
                          className="ms-gutter-md inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
                        >
                          {t('القايمة المختصرة')}
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <form action={staffLogoutAction}>
        <button className="button secondary" type="submit">
          {t('خروج')}
        </button>
      </form>
    </main>
  );
}
