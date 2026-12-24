import { RichText } from '../../rich-text';
import Link from 'next/link';
import { Icon } from '../../icons';
import { MIcon } from '../../material-icons';
import { SaveButton } from '../../save-button';
import { ShareButtons } from '../../share-buttons';
import { CompanyContact } from '../../company-contact';
import { savedAmong } from '../../../lib/saved-jobs';
import { accessTokenOrNull } from '../../../lib/session';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ApiError, listPublicJobs } from '../../../lib/api';
import { getPublicJob, type JobDetail } from '../../../lib/candidate';
import { numberLabel, salaryLabel, salaryParts } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';
import { JobDetails } from './job-details';

export const dynamic = 'force-dynamic';

// One request for both the tab's title and the page.
const loadJob = cache(getPublicJob);

/** The tab says which job it is; anything that goes wrong is left for the page itself to explain. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getLangAndT();
  const r = await loadJob((await params).slug).catch(() => null);
  return { title: r?.ok ? t('{title} — وظفني', { title: r.data.title }) : t('الوظيفة — وظفني') };
}

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { slug } = await params;
  let job: JobDetail | null = null;
  let gone = false;
  let failed = false;
  try {
    const r = await loadJob(slug);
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
          <p>{t('مقدرناش نحمل الوظيفة دلوقتي. جرب تاني.')}</p>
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
  const salary = salaryParts(job.salary, loc);
  return (
    <main className="stitch max-lg:pb-24">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-page-margin py-8 flex flex-col gap-gutter-lg">
        <nav
          aria-label={t('مسار الصفحة')}
          className="flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant"
        >
          <Link href="/jobs" className="inline-flex items-center gap-1 min-h-[44px] hover:text-light-primary">
            <MIcon name="arrow_forward" size={16} className="turns" />
            {t('كل الوظايف')}
          </Link>
          <span>/</span>
          <span dir="auto" className="text-light-on-surface">
            {job.title}
          </span>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            <section className="jc relative overflow-hidden flex flex-col gap-gutter-lg">
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  {job.company_name ? (
                    <Link
                      href={`/jobs/${encodeURIComponent(job.slug)}/company`}
                      className="company-logo-link"
                      aria-label={job.company_name}
                    >
                      {job.has_logo ? (
                        <img src={`/logo/${job.id}`} alt="" width={64} height={64} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                      ) : (
                        <span className="w-16 h-16 rounded-lg bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-headline-md shrink-0">
                          {job.company_name.trim().charAt(0)}
                        </span>
                      )}
                    </Link>
                  ) : job.has_logo ? (
                    <img src={`/logo/${job.id}`} alt="" width={64} height={64} className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  ) : (
                    <span className="w-16 h-16 rounded-lg bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-headline-md shrink-0">
                      W
                    </span>
                  )}
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <h1 dir="auto" className="font-headline text-headline-lg text-light-on-surface">
                        {job.title}
                      </h1>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        <MIcon name="verified" size={14} />
                        {t('متراجعة')}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-light-primary">
                      {job.company_name ? (
                        <Link href={`/jobs/${encodeURIComponent(job.slug)}/company`} className="company-name-link">
                          <span className="company-name" dir="auto">
                            {job.company_name}
                          </span>
                        </Link>
                      ) : (
                        t('شركة غير معلنة')
                      )}
                      {job.city ? ` • ${job.city}` : ''}
                    </p>
                  </div>
                </div>
                {salary ? (
                  <div className="jd-box jd-salary">
                    <span className="jd-ico">
                      <Icon name="wallet" />
                    </span>
                    <div className="jd-text">
                      <span className="jd-k">{salary.label}</span>
                      <strong className="jd-v">{salary.value}</strong>
                    </div>
                  </div>
                ) : null}
              </div>
              <JobDetails job={job} loc={loc} />
            </section>
            {job.description ? (
              <section className="jc" aria-labelledby="desc">
                <div className="jc-title">
                  <span className="jd-ico">
                    <Icon name="clipboard" />
                  </span>
                  <h2 id="desc">{t('عن الوظيفة')}</h2>
                </div>
                <RichText text={job.description} />
              </section>
            ) : null}
            <CompanyContact contact={job.company_contact} t={t} />
            {similar.length > 0 ? (
              <section className="jc" aria-labelledby="similar">
                <div className="jc-title">
                  <span className="jd-ico">
                    <Icon name="briefcase" />
                  </span>
                  <h2 id="similar">{t('وظايف مشابهة')}</h2>
                </div>
                <div className="jc-grid">
                  {similar.map((j) => {
                    const pay = salaryLabel(j.salary, loc);
                    return (
                      <Link key={j.id} href={`/jobs/${encodeURIComponent(j.slug)}`} className="jd-box jd-link">
                        <span className="jd-ico jd-logo">
                          {j.has_logo ? (
                            <img src={`/logo/${j.id}`} alt="" width={44} height={44} loading="lazy" />
                          ) : j.company_name ? (
                            j.company_name.trim().charAt(0)
                          ) : (
                            <Icon name="briefcase" />
                          )}
                        </span>
                        <span className="jd-text">
                          <span dir="auto" className="jd-v">
                            {j.title}
                          </span>
                          <span className="jd-k">
                            <bdi>{j.company_name ?? t('شركة غير معلنة')}</bdi>
                            {j.city ? ` • ${j.city}` : ''}
                          </span>
                          {pay ? <span className="jd-pay">{pay}</span> : null}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>
          <aside className="jc lg:col-span-4 flex flex-col gap-gutter-md lg:sticky lg:top-24">
            {job.applicants !== undefined ? (
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">{t('حالة التقديم')}</span>
                <span className="font-label text-label-md text-light-secondary">
                  {job.applicants === 0 ? t('كن أول المتقدمين') : t('{n} قدموا على الوظيفة دي', { n: numberLabel(job.applicants, loc) })}
                </span>
              </div>
            ) : null}
            <Link
              href={`/jobs/${encodeURIComponent(job.slug)}/apply`}
              className="max-lg:hidden w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              <MIcon name="send" size={18} />
              <span>{t('قدم على الوظيفة')}</span>
            </Link>
            <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3 flex items-center justify-end">
              <Link
                href={`/jobs/${encodeURIComponent(job.slug)}/apply`}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shrink-0"
              >
                {t('قدم على الوظيفة')}
              </Link>
            </div>
            <SaveButton jobId={job.id} saved={saved} next={jobPath} variant="stitch-wide" />
            <ShareButtons title={job.title} path={jobPath} />
            <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-center">
              <Link href={`/jobs/${encodeURIComponent(job.slug)}/report`} className="job-action job-action-report">
                <MIcon name="flag" size={18} />
                {t('بلغ عن الوظيفة')}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
