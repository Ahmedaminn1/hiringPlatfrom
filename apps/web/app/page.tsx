import Link from 'next/link';
import { ApiError, listPublicJobs, type PublicJob } from '../lib/api';
import { CATEGORY_LABELS } from '../lib/job-form';
import { getLangAndT } from '../lib/i18n/server';
import { employmentLabel, workplaceLabel } from '../lib/labels';

export const dynamic = 'force-dynamic';

const POPULAR = ['social_media', 'content', 'design', 'sales', 'accounting', 'customer_service'];

/** The newest jobs. The home page still works when they cannot be loaded. */
async function latestJobs(): Promise<PublicJob[]> {
  try {
    return (await listPublicJobs({})).items.slice(0, 6);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'home_jobs_load_failed', reason: e.message, status: e.status }));
    return [];
  }
}

export default async function Home() {
  const { t } = await getLangAndT();
  const jobs = await latestJobs();
  return (
    <main className="home">
      <section className="hero">
        <span className="skyline" aria-hidden="true" />
        <h1>{t('قدّم على شغلك الجاي في دقايق، وتابع طلبك خطوة بخطوة')}</h1>
        <p>{t('وظايف متراجعة قبل النشر، وحالة طلبك قدامك طول الوقت.')}</p>
        <form action="/jobs" method="get" className="search" role="search">
          <label htmlFor="home-q">{t('الوظيفة أو المجال')}</label>
          <div className="search-row">
            <input id="home-q" name="q" type="search" maxLength={100} placeholder={t('مثلًا: مبيعات، محاسب، محتوى')} autoComplete="off" />
            <button type="submit" className="button">
              {t('بحث')}
            </button>
          </div>
        </form>
        <nav className="popular" aria-label={t('الأكثر بحثًا')}>
          <span>{t('الأكثر بحثًا:')}</span>
          {POPULAR.map((c) => (
            <Link key={c} href={`/jobs?category=${c}`}>
              {t(CATEGORY_LABELS[c] ?? c)}
            </Link>
          ))}
        </nav>
        <Link className="button secondary" href="/jobs">
          {t('شوف الوظايف')}
        </Link>
        <ul className="trust" aria-label={t('مميزات')}>
          <li>{t('وظايف متراجعة')}</li>
          <li>{t('دخول من غير باسورد')}</li>
          <li>{t('حالة طلبك قدامك')}</li>
        </ul>
      </section>

      {jobs.length > 0 ? (
        <section aria-labelledby="latest">
          <h2 id="latest">{t('أحدث الوظايف')}</h2>
          <ul className="latest">
            {jobs.map((job) => (
              <li key={job.id} className="job card-job">
                <span className="avatar" aria-hidden="true">
                  {(job.company_name ?? t('شركة غير معلنة')).trim().charAt(0)}
                </span>
                <h3>
                  <Link href={`/jobs/${encodeURIComponent(job.slug)}`}>{job.title}</Link>
                </h3>
                <p className="company">{job.company_name ?? t('شركة غير معلنة')}</p>
                <p className="facts chips">
                  {[job.city, t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].map((x, i) => (
                    <span key={i}>{x}</span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ol className="features">
        <li>
          <span className="step" aria-hidden="true">
            1
          </span>
          <h2>{t('ادخل برقم موبايلك')}</h2>
          <p>{t('من غير باسورد: كود على موبايلك وخلاص.')}</p>
        </li>
        <li>
          <span className="step" aria-hidden="true">
            2
          </span>
          <h2>{t('قدّم على الوظيفة')}</h2>
          <p>{t('جاوب أسئلة الشركة وابعت طلبك.')}</p>
        </li>
        <li>
          <span className="step" aria-hidden="true">
            3
          </span>
          <h2>{t('تابع ردّك')}</h2>
          <p>{t('حالة طلبك واضحة، وبياناتك تحت تحكمك.')}</p>
        </li>
      </ol>

      <section className="cta">
        <h2>{t('بتوظّف؟ ابعتلنا احتياجك')}</h2>
        <p>{t('سيب بياناتك ونعمل لك حساب تنشر منه وظايفك.')}</p>
        <Link className="button" href="/companies/join">
          {t('سجّل شركتك')}
        </Link>
      </section>
    </main>
  );
}
