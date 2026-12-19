import Link from 'next/link';
import { MIcon } from '../../material-icons';
import { SaveButton } from '../../save-button';
import { ShareButtons } from '../../share-buttons';
import { CompanyContact } from '../../company-contact';
import { savedAmong } from '../../../lib/saved-jobs';
import { accessTokenOrNull } from '../../../lib/session';
import { notFound } from 'next/navigation';
import { ApiError, listPublicJobs } from '../../../lib/api';
import { getPublicJob, type JobDetail } from '../../../lib/candidate';
import { commaSep, employmentLabel, numberLabel, salaryLabel, shiftLabel, workDaysLabel, workplaceLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { slug } = await params;
  let job: JobDetail | null = null;
  let gone = false;
  let failed = false;
  try {
    const r = await getPublicJob(slug);
    if (r.ok) job = r.data;
    else if (r.problem.status === 404) notFound();
    else if (r.problem.status === 410) gone = true;
    else failed = true;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    failed = true;
    console.error(JSON.stringify({ event: 'job_load_failed', reason: e.message, status: e.status }));
  }

  if (gone) {
    return (
      <main>
        <h1>{t('الوظيفة دي خلصت')}</h1>
        <section className="state" aria-live="polite">
          <p>{t('الشركة قفلت التقديم على الوظيفة دي أو مدتها انتهت.')}</p>
          <Link className="button" href="/jobs">
            {t('شوف وظايف تانية')}
          </Link>
        </section>
      </main>
    );
  }
  if (failed || !job) {
    return (
      <main>
        <h1>{t('الوظيفة')}</h1>
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمّل الوظيفة دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href={`/jobs/${encodeURIComponent(slug)}`}>
            {t('حاول تاني')}
          </Link>
        </section>
      </main>
    );
  }

  // Similar jobs: same field, newest first, never this one. A failure here only hides the section.
  const similar = await listPublicJobs({ category: job.category })
    .then((p) => p.items.filter((j) => j.id !== job.id).slice(0, 4))
    .catch(() => []);
  const saved = (await savedAmong([job.id], await accessTokenOrNull())).has(job.id);
  const jobPath = `/jobs/${encodeURIComponent(job.slug)}`;
  const salary = salaryLabel(job.salary, loc);
  const shift = shiftLabel(job.schedule.shift, loc);
  const hours =
    job.schedule.start_time && job.schedule.end_time ? t('من {a} إلى {b}', { a: job.schedule.start_time, b: job.schedule.end_time }) : null;
  return (
    <main className="stitch max-lg:pb-20">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-page-margin py-8 flex flex-col gap-gutter-lg">
        <nav
          aria-label={t('مسار الصفحة')}
          className="flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant"
        >
          <Link href="/jobs" className="inline-flex items-center gap-1 min-h-[44px] hover:text-light-primary">
            <MIcon name="arrow_forward" size={16} />
            {t('كل الوظايف')}
          </Link>
          <span>/</span>
          <span className="text-light-on-surface">{job.title}</span>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <section className="relative overflow-hidden rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
              <svg
                className="pointer-events-none absolute top-0 left-0 w-48 h-48 opacity-60"
                viewBox="0 0 200 200"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="20" cy="20" r="110" fill="#F2F4F4" />
                <circle cx="20" cy="20" r="70" stroke="#6CF8BB" strokeWidth="4" opacity="0.5" />
              </svg>
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  {job.has_logo ? (
                    <img src={`/logo/${job.id}`} alt="" width={64} height={64} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  ) : (
                    <span className="w-16 h-16 rounded-lg bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-headline-md shrink-0">
                      {(job.company_name ?? 'W').trim().charAt(0)}
                    </span>
                  )}
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <h1 className="font-headline text-headline-lg text-light-on-surface">{job.title}</h1>
                      <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {t('متراجعة')}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-light-primary">
                      {job.company_name ? (
                        <Link
                          href={`/jobs/${encodeURIComponent(job.slug)}/company`}
                          className="inline-flex items-center min-h-[44px] hover:underline"
                        >
                          {job.company_name}
                        </Link>
                      ) : (
                        t('شركة غير معلنة')
                      )}
                      {job.city ? ` • ${job.city}` : ''}
                    </p>
                  </div>
                </div>
              </div>
              <dl className="relative grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
                <div className="rounded-md bg-light-surface-container-low p-3 flex flex-col gap-1">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">{t('المكان')}</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {[job.city, job.area].filter(Boolean).join(commaSep(loc))}
                  </dd>
                </div>
                <div className="rounded-md bg-light-surface-container-low p-3 flex flex-col gap-1">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">{t('نوع الشغل')}</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {[t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].join(' • ')}
                  </dd>
                </div>
                <div className="rounded-md bg-light-surface-container-low p-3 flex flex-col gap-1">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">{t('أيام العمل')}</dt>
                  <dd className="font-label text-label-lg text-light-on-surface">
                    {[
                      workDaysLabel(job.schedule.work_days, loc),
                      hours,
                      shift,
                      job.schedule.weekly_hours ? t('{n} ساعة في الأسبوع', { n: numberLabel(job.schedule.weekly_hours, loc) }) : null,
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </dd>
                </div>
                {salary ? (
                  <div className="rounded-md bg-light-surface-variant p-3 flex flex-col gap-1">
                    <dt className="font-label text-label-sm text-light-primary">{t('المرتب')}</dt>
                    <dd className="font-label text-label-lg text-light-primary tabular-nums">{salary}</dd>
                  </div>
                ) : null}
                {job.typical_response_days != null ? (
                  <div className="rounded-md bg-light-surface-container-low p-3 flex flex-col gap-1">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">{t('الرد')}</dt>
                    <dd className="font-label text-label-lg text-light-on-surface">
                      {t('الشركة بترد غالبًا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(job.typical_response_days)), loc) })}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </section>
            {job.description ? (
              <section
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
                aria-labelledby="desc"
              >
                <h2 id="desc" className="font-headline text-headline-md text-light-on-surface">
                  {t('عن الوظيفة')}
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose whitespace-pre-line">{job.description}</p>
              </section>
            ) : null}
            <CompanyContact contact={job.company_contact} t={t} />
            {similar.length > 0 ? (
              <section className="flex flex-col gap-gutter-md" aria-labelledby="similar">
                <h2 id="similar" className="font-headline text-headline-md text-light-on-surface">
                  {t('وظايف مشابهة')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {similar.map((j) => {
                    const pay = salaryLabel(j.salary, loc);
                    return (
                      <Link
                        key={j.id}
                        href={`/jobs/${encodeURIComponent(j.slug)}`}
                        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary"
                      >
                        <h3 className="font-title text-title-md text-light-on-surface">{j.title}</h3>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {[j.company_name ?? t('شركة غير معلنة'), j.city].filter(Boolean).join(' • ')}
                        </p>
                        {pay ? <span className="font-label text-label-md text-light-primary tabular-nums">{pay}</span> : null}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
          <aside className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md lg:sticky lg:top-24 shadow-sm">
            {job.applicants !== undefined ? (
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">{t('حالة التقديم')}</span>
                <span className="font-label text-label-md text-light-secondary">
                  {job.applicants === 0 ? t('كن أول المتقدمين') : t('{n} قدّموا على الوظيفة دي', { n: numberLabel(job.applicants, loc) })}
                </span>
              </div>
            ) : null}
            <Link
              href={`/jobs/${encodeURIComponent(job.slug)}/apply`}
              className="max-lg:hidden w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              <MIcon name="send" size={18} />
              <span>{t('قدّم على الوظيفة')}</span>
            </Link>
            <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center justify-end">
              <Link
                href={`/jobs/${encodeURIComponent(job.slug)}/apply`}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shrink-0"
              >
                {t('قدّم على الوظيفة')}
              </Link>
            </div>
            <SaveButton jobId={job.id} saved={saved} next={jobPath} variant="stitch-wide" />
            <ShareButtons title={job.title} path={jobPath} />
            <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-center">
              <Link
                href={`/jobs/${encodeURIComponent(job.slug)}/report`}
                className="inline-flex items-center gap-1.5 min-h-[44px] font-label text-label-md text-light-error hover:underline"
              >
                <MIcon name="flag" size={16} />
                {t('بلّغ عن الوظيفة')}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
