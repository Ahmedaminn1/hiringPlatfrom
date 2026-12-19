import Link from 'next/link';
import { MIcon } from '../../material-icons';
import { CompanyAvatar } from '../../company-avatar';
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
    <main className="job-page">
      <p className="crumb">
        <Link href="/jobs">{t('← كل الوظايف')}</Link> <span aria-hidden="true">/</span> <span>{job.title}</span>
      </p>
      <div className="job-layout">
        <div>
          <section className="panel">
            <div className="job-head">
              <CompanyAvatar jobId={job.id} name={job.company_name ?? t('شركة غير معلنة')} hasLogo={job.has_logo} />
              <div>
                <h1>
                  {job.title} <span className="status-chip">{t('متراجعة')}</span>
                </h1>
                <p className="company">
                  {job.company_name ? (
                    <Link href={`/jobs/${encodeURIComponent(job.slug)}/company`}>{job.company_name}</Link>
                  ) : (
                    t('شركة غير معلنة')
                  )}
                </p>
              </div>
            </div>
            <dl className="facts-list">
              <div>
                <dt>{t('المكان')}</dt>
                <dd>{[job.city, job.area].filter(Boolean).join(commaSep(loc))}</dd>
              </div>
              <div>
                <dt>{t('نوع الشغل')}</dt>
                <dd>{[t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].join(' · ')}</dd>
              </div>
              <div>
                <dt>{t('أيام العمل')}</dt>
                <dd>
                  {[
                    workDaysLabel(job.schedule.work_days, loc),
                    hours,
                    shift,
                    job.schedule.weekly_hours ? t('{n} ساعة في الأسبوع', { n: numberLabel(job.schedule.weekly_hours, loc) }) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </dd>
              </div>
              {salary ? (
                <>
                  <div>
                    <dt>{t('المرتب')}</dt>
                    <dd>{salary}</dd>
                  </div>
                </>
              ) : null}

              {job.typical_response_days != null ? (
                <>
                  <div>
                    <dt>{t('الرد')}</dt>
                    <dd>
                      {t('الشركة بترد غالبًا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(job.typical_response_days)), loc) })}
                    </dd>
                  </div>
                </>
              ) : null}
            </dl>
          </section>
          {job.description ? (
            <section className="panel" aria-labelledby="desc">
              <h2 id="desc">{t('عن الوظيفة')}</h2>
              <p className="prose">{job.description}</p>
            </section>
          ) : null}
          <CompanyContact contact={job.company_contact} t={t} />
          {similar.length > 0 ? (
            <section className="panel" aria-labelledby="similar">
              <h2 id="similar">{t('وظايف مشابهة')}</h2>
              <ul className="jobs" aria-label={t('وظايف مشابهة')}>
                {similar.map((j) => (
                  <li key={j.id} className="job card-job">
                    <CompanyAvatar jobId={j.id} name={j.company_name ?? t('شركة غير معلنة')} hasLogo={j.has_logo} />
                    <h3>
                      <Link href={`/jobs/${encodeURIComponent(j.slug)}`}>{j.title}</Link>
                    </h3>
                    <p className="company">{j.company_name ?? t('شركة غير معلنة')}</p>
                    <p className="facts chips">
                      {[j.city, t(employmentLabel(j.employment_type)), t(workplaceLabel(j.workplace))].map((x, i) => (
                        <span key={i}>{x}</span>
                      ))}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        <aside className="apply-box">
          {job.applicants !== undefined ? (
            <p className="apply-state">
              <span>{t('حالة التقديم')}</span>
              <strong>
                {job.applicants === 0 ? t('كن أول المتقدمين') : t('{n} قدّموا على الوظيفة دي', { n: numberLabel(job.applicants, loc) })}
              </strong>
            </p>
          ) : null}
          <Link className="button" href={`/jobs/${encodeURIComponent(job.slug)}/apply`}>
            <MIcon name="send" size={18} /> {t('قدّم على الوظيفة')}
          </Link>
          <SaveButton jobId={job.id} saved={saved} next={jobPath} />
          <ShareButtons title={job.title} path={jobPath} />
          <Link className="report" href={`/jobs/${encodeURIComponent(job.slug)}/report`}>
            <MIcon name="flag" size={16} /> {t('بلّغ عن الوظيفة')}
          </Link>
        </aside>
      </div>
    </main>
  );
}
