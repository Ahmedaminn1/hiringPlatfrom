import Link from 'next/link';
import { CompanyAvatar } from './company-avatar';
import { CompanyHover } from './company-hover';
import { Applicants } from './applicants';
import { ApiError, listPublicJobs, type PublicJob } from '../lib/api';
import { CATEGORY_LABELS } from '../lib/job-form';
import { getLangAndT } from '../lib/i18n/server';
import { appStatusLabel, employmentLabel, numberLabel, workplaceLabel } from '../lib/labels';

export const dynamic = 'force-dynamic';

/**
 * Market salaries in Egypt, monthly EGP, from two public salary guides (read December 2026). Survey estimates, not offers.
 * Not the same basis: cvpromaker states take-home pay; mafeshsho8l states pay before tax and insurance.
 */
const CVPRO = { name: 'CVProMaker', href: 'https://www.cvpromaker.com/salaries/egypt' };
const MAFESH = { name: 'mafeshsho8l', href: 'https://mafeshsho8l.com/salary-guide-egypt' };
const MARKET_SALARIES: { title: string; junior: [number, number]; mid: [number, number]; source: typeof CVPRO }[] = [
  { title: 'Frontend Developer', junior: [8000, 19000], mid: [15000, 34000], source: CVPRO },
  { title: 'Backend Developer', junior: [10000, 24000], mid: [21000, 44000], source: CVPRO },
  { title: 'Mobile Developer', junior: [9000, 20000], mid: [17000, 47000], source: CVPRO },
  { title: 'DevOps Engineer', junior: [12000, 22000], mid: [20000, 45000], source: CVPRO },
  { title: 'UI / UX Designer', junior: [8000, 17000], mid: [15000, 35000], source: CVPRO },
  { title: 'Data / Analytics', junior: [10000, 20000], mid: [18000, 38000], source: CVPRO },
  { title: 'Digital Marketing Specialist', junior: [6000, 12000], mid: [14000, 28000], source: MAFESH },
  { title: 'Accountant', junior: [6000, 10000], mid: [12000, 22000], source: MAFESH },
  { title: 'HR Specialist', junior: [6000, 11000], mid: [13000, 25000], source: MAFESH },
  { title: 'Sales Representative', junior: [5000, 10000], mid: [12000, 25000], source: MAFESH },
  { title: 'Customer Support', junior: [4500, 8000], mid: [9000, 16000], source: MAFESH },
];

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
  const loc = await getLangAndT();
  const { t } = loc;
  const jobs = await latestJobs();
  const range = ([a, b]: [number, number]) => t('من {a} إلى {b}', { a: numberLabel(a, loc), b: numberLabel(b, loc) });
  return (
    <main className="home">
      <div className="home-top">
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
          <p className="hero-company">
            {t('بتوظّف؟')} <Link href="/companies/join">{t('سجّل شركتك')} ←</Link>
          </p>
        </section>
        <section className="track" aria-labelledby="track">
          <h2 id="track">{t('طلبك بيعدّي بالمراحل دي')}</h2>
          <ol className="track-steps">
            {['submitted', 'under_review', 'interview_scheduled', 'offer'].map((c) => (
              <li key={c}>
                <span aria-hidden="true" />
                {t(appStatusLabel(c))}
              </li>
            ))}
          </ol>
          <p className="hint">{t('بعد ما تقدّم، كل مرحلة بتظهرلك في طلباتي.')}</p>
        </section>
      </div>

      {jobs.length > 0 ? (
        <section aria-labelledby="latest">
          <h2 id="latest">{t('أحدث الوظايف')}</h2>
          <ul className="latest">
            {jobs.map((job) => (
              <li key={job.id} className="job card-job">
                {job.company_name ? (
                  <CompanyHover slug={job.slug} name={job.company_name}>
                    <CompanyAvatar jobId={job.id} name={job.company_name} hasLogo={job.has_logo} />
                  </CompanyHover>
                ) : (
                  <CompanyAvatar jobId={job.id} name={t('شركة غير معلنة')} hasLogo={job.has_logo} />
                )}
                <h3>
                  <Link href={`/jobs/${encodeURIComponent(job.slug)}`}>{job.title}</Link>
                </h3>
                <p className="company">
                  {job.company_name ? (
                    <CompanyHover slug={job.slug} name={job.company_name}>
                      <span className="company-name">{job.company_name}</span>
                    </CompanyHover>
                  ) : (
                    t('شركة غير معلنة')
                  )}
                </p>
                <p className="facts chips">
                  {[job.city, t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].map((x, i) => (
                    <span key={i}>{x}</span>
                  ))}
                </p>
                <Applicants n={job.applicants} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="market" className="market">
        <h2 id="market">{t('رواتب السوق في مصر (تقريبية)')}</h2>
        <p className="hint">
          {t('بالجنيه في الشهر، من أدلة مرتبات عامة على النت. تقديرات للاسترشاد وبتختلف من مصدر للتاني. آخر مراجعة: ديسمبر ٢٠٢٦.')}
        </p>
        <div className="market-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t('الوظيفة')}</th>
                <th scope="col">{t('مبتدئ')}</th>
                <th scope="col">{t('خبرة متوسطة')}</th>
                <th scope="col">{t('المصدر')}</th>
              </tr>
            </thead>
            <tbody>
              {MARKET_SALARIES.map((r) => (
                <tr key={r.title}>
                  <th scope="row">
                    <bdi>{r.title}</bdi>
                  </th>
                  <td>{range(r.junior)}</td>
                  <td>{range(r.mid)}</td>
                  <td>
                    <a href={r.source.href} target="_blank" rel="noopener noreferrer">
                      {r.source.name}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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
