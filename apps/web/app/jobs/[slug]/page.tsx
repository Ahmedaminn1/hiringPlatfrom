import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { getPublicJob, type JobDetail } from '../../../lib/candidate';
import { employmentLabel, numberLabel, salaryLabel, shiftLabel, workDaysLabel, workplaceLabel } from '../../../lib/labels';
import styles from './job-article.module.css';

export const dynamic = 'force-dynamic';

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const en = (await cookies()).get('wuzzafny_language')?.value === 'en';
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
        <h1>{en ? 'This job is closed' : 'الوظيفة دي خلصت'}</h1>
        <section className="state" aria-live="polite">
          <p>{en ? 'Applications for this job are closed.' : 'الشركة قفلت التقديم على الوظيفة دي أو مدتها انتهت.'}</p>
          <Link className="button" href="/jobs">
            {en ? 'Browse other jobs' : 'شوف وظايف تانية'}
          </Link>
        </section>
      </main>
    );
  }
  if (failed || !job) {
    return (
      <main>
        <h1>{en ? 'Job' : 'الوظيفة'}</h1>
        <section className="state" role="alert">
          <p>{en ? 'We could not load this job. Please try again.' : 'مقدرناش نحمّل الوظيفة دلوقتي. جرّب تاني.'}</p>
          <Link className="button" href={`/jobs/${encodeURIComponent(slug)}`}>
            {en ? 'Try again' : 'حاول تاني'}
          </Link>
        </section>
      </main>
    );
  }

  const demo = en && job.slug === 'demo-marketing' && job.title === 'أخصائي تسويق (تجريبي)' && job.description === 'وظيفة تجريبية لاختبار واجهة الموقع.';
  const title = demo ? 'Marketing Specialist (Demo)' : job.title;
  const description = demo ? 'A demonstration job for testing the website interface.' : job.description;
  const company = demo && job.company_name === 'شركة تجريبية - للعرض فقط' ? 'Demo company — for display only' : job.company_name;
  const cities: Record<string, string> = { 'القاهرة': 'Cairo', 'الجيزة': 'Giza', 'الإسكندرية': 'Alexandria' };
  const city = en ? (cities[job.city] ?? job.city) : job.city;
  const employment = en ? ({ full_time: 'Full-time', part_time: 'Part-time', freelance: 'Freelance', internship: 'Internship' } as Record<string, string>)[job.employment_type] ?? job.employment_type : employmentLabel(job.employment_type);
  const workplace = en ? ({ onsite: 'On-site', remote: 'Remote', hybrid: 'Hybrid' } as Record<string, string>)[job.workplace] ?? job.workplace : workplaceLabel(job.workplace);
  const salary = en && job.salary ? `EGP ${job.salary.min.toLocaleString('en-US')}–${job.salary.max.toLocaleString('en-US')} (${job.salary.basis === 'net' ? 'net' : 'gross'})` : salaryLabel(job.salary);
  const shift = en ? ({ morning_evening: 'Morning and evening', rotating: 'Rotating shifts' } as Record<string, string>)[job.schedule.shift ?? ''] ?? null : shiftLabel(job.schedule.shift);
  const hours = job.schedule.start_time && job.schedule.end_time ? (en ? `From ${job.schedule.start_time} to ${job.schedule.end_time}` : `من ${job.schedule.start_time} إلى ${job.schedule.end_time}`) : null;
  return (
    <main className={styles.page} lang={en ? "en" : "ar"} dir={en ? "ltr" : "rtl"}>
      <p className={styles.crumb}>
        <Link href="/jobs">{en ? '← All jobs' : '← كل الوظايف'}</Link>
      </p>
      <header className={styles.masthead}><span>{en ? 'The jobs newspaper' : 'جريدة فرص الشغل'}</span><span>{en ? 'Classifieds' : 'الإعلانات المبوبة'}</span></header>
      <div className={styles.layout}>
        <article className={styles.article}>
          <span className={styles.kicker}>{en ? 'Job opportunity' : 'فرصة عمل'}</span>
          <h1>{title}</h1>
          <p className={styles.company}>{company ?? (en ? 'Company not disclosed' : 'شركة غير معلنة')}</p>
          <div className={styles.dateline}>{[city, job.area, employment, workplace].filter(Boolean).join(' · ')}</div>
          {description ? (
            <section className={styles.story} aria-labelledby="desc">
              <h2 id="desc">{en ? 'About the job' : 'عن الوظيفة'}</h2>
              {en && !demo && <p lang="en">The employer’s description is shown in its original language.</p>}<p dir="auto">{description}</p>
            </section>
          ) : null}
        </article>
        <aside className={styles.sidebar}>
          <section className={styles.facts}>
            <h2>{en ? 'Job details' : 'تفاصيل الفرصة'}</h2>
            <dl>
              <dt>{en ? 'Location' : 'المكان'}</dt>
              <dd>{[city, job.area].filter(Boolean).join('، ')}</dd>
              <dt>{en ? 'Employment' : 'نوع الشغل'}</dt>
              <dd>{[employment, workplace].join(' · ')}</dd>
              {job.applicant_count != null ? <><dt>{en ? 'Applicants' : 'عدد المتقدمين'}</dt><dd>{en ? job.applicant_count.toLocaleString('en-US') : `${numberLabel(job.applicant_count)} متقدم`}</dd></> : null}
              <dt>{en ? 'Working days' : 'أيام العمل'}</dt>
              <dd>
                {[
                  en ? job.schedule.work_days.map(day => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day]).filter(Boolean).join(', ') : workDaysLabel(job.schedule.work_days),
                  hours,
                  shift,
                  job.schedule.weekly_hours ? (en ? `${job.schedule.weekly_hours} hours per week` : `${numberLabel(job.schedule.weekly_hours)} ساعة في الأسبوع`) : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </dd>
              {salary ? (
                <>
                  <dt>{en ? 'Salary' : 'المرتب'}</dt>
                  <dd>{salary}</dd>
                </>
              ) : null}
              {job.typical_response_days != null ? (
                <>
                  <dt>{en ? 'Response' : 'الرد'}</dt>
                  <dd>{en ? `The company usually responds within ${Math.max(1, Math.round(job.typical_response_days))} days` : `الشركة بترد غالبًا خلال ${numberLabel(Math.max(1, Math.round(job.typical_response_days)))} يوم`}</dd>
                </>
              ) : null}
            </dl>
          </section>
          <div className={styles.apply}>
          <Link className={styles.applyButton} href={`/jobs/${encodeURIComponent(job.slug)}/apply`}>
            {en ? 'Apply for this job' : 'قدّم على الوظيفة'}
          </Link>
          <Link className={styles.report} href={`/jobs/${encodeURIComponent(job.slug)}/report`}>
            {en ? 'Report this job' : 'بلّغ عن الوظيفة'}
          </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
