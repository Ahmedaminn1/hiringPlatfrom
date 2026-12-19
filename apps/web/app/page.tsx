import Link from 'next/link';
import { MIcon } from './material-icons';
import { CompanyAvatar } from './company-avatar';
import { CompanyHover } from './company-hover';
import { Applicants } from './applicants';
import { ApiError, listPublicJobs, type PublicJob } from '../lib/api';
import { CATEGORY_LABELS } from '../lib/job-form';
import { getLangAndT } from '../lib/i18n/server';
import { appStatusLabel, employmentLabel, numberLabel, salaryLabel, workplaceLabel } from '../lib/labels';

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
async function latestJobs(): Promise<{ items: PublicJob[]; total: number }> {
  try {
    const page = await listPublicJobs({});
    return { items: page.items.slice(0, 6), total: page.total ?? page.items.length };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'home_jobs_load_failed', reason: e.message, status: e.status }));
    return { items: [], total: 0 };
  }
}

export default async function Home() {
  const loc = await getLangAndT();
  const { t } = loc;
  const { items: jobs, total } = await latestJobs();
  const featured = jobs[Math.floor(Math.random() * jobs.length)];
  const mids = MARKET_SALARIES.map((r) => (r.mid[0] + r.mid[1]) / 2);
  const topMid = Math.max(...mids);
  const cities = [...new Set(jobs.map((j) => j.city).filter((c): c is string => Boolean(c)))];
  const range = ([a, b]: [number, number]) => t('من {a} إلى {b}', { a: numberLabel(a, loc), b: numberLabel(b, loc) });
  return (
    <main className="home">
      <section className="sh">
        <div className="sh-main">
          <div className="sh-chips">
            <span className="sh-chip sh-chip-green">
              <MIcon name="verified" size={18} />
              {t('وظايف متراجعة قبل النشر')}
            </span>
          </div>
          <h1>{t('قدّم على شغلك الجاي في دقايق، وتابع طلبك خطوة بخطوة')}</h1>
          <p className="sh-lead">{t('وظايف متراجعة قبل النشر، وحالة طلبك قدامك طول الوقت.')}</p>
          <form action="/jobs" method="get" className="sh-search" role="search">
            <label className="sh-q">
              <MIcon name="search" size={24} />
              <span className="sr-only">{t('الوظيفة أو المجال')}</span>
              <input name="q" type="search" maxLength={100} placeholder={t('مثلًا: مبيعات، محاسب، محتوى')} autoComplete="off" />
            </label>
            {cities.length > 0 ? (
              <label className="sh-city">
                <MIcon name="location_on" size={22} />
                <select name="city" aria-label={t('المدينة')} defaultValue="">
                  <option value="">{t('كل المدن')}</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <button type="submit" className="sh-go">
              <MIcon name="search" size={22} />
              {t('بحث')}
            </button>
          </form>
          <nav className="sh-popular" aria-label={t('الأكثر بحثًا')}>
            <span>{t('الأكثر بحثًا:')}</span>
            {POPULAR.map((c) => (
              <Link key={c} href={`/jobs?category=${c}`}>
                {t(CATEGORY_LABELS[c] ?? c)}
              </Link>
            ))}
          </nav>
          <div className="sh-foot">
            <ul className="sh-trust" aria-label={t('مميزات')}>
              <li>
                <MIcon name="check_circle" size={20} />
                {t('دخول من غير باسورد')}
              </li>
              <li>
                <MIcon name="visibility" size={20} />
                {t('حالة طلبك قدامك')}
              </li>
              <li>
                <MIcon name="shield" size={20} />
                {t('وظايف متراجعة')}
              </li>
            </ul>
            <Link className="sh-all" href="/jobs">
              {t('شوف الوظايف')}
              <MIcon name="arrow_back" size={20} />
            </Link>
          </div>
        </div>
        <aside className="sh-side" aria-label={t('طلبك بيعدّي بالمراحل دي')}>
          <span className="sh-shape" aria-hidden="true" />
          <article className="sh-track">
            <header>
              <span className="sh-logo">{(featured?.company_name ?? 'W').trim().charAt(0).toUpperCase()}</span>
              <div>
                <h2>{featured?.title ?? t('طلبك بيعدّي بالمراحل دي')}</h2>
                <p>
                  {featured?.company_name ? `${featured.company_name} • ` : ''}
                  {t('متابعة الطلب')}
                </p>
              </div>
              <span className="sh-seen">{t(appStatusLabel('under_review'))}</span>
            </header>
            <ol>
              {(
                [
                  ['submitted', 'check'],
                  ['under_review', 'manage_search'],
                  ['interview_scheduled', 'groups'],
                ] as const
              ).map(([c, icon], i) => (
                <li key={c} className={i === 1 ? 'is-now' : i === 0 ? 'is-done' : undefined}>
                  <span className="sh-dot">
                    <MIcon name={icon} size={18} />
                  </span>
                  <span className="sh-step">{t(appStatusLabel(c))}</span>
                </li>
              ))}
            </ol>
            <p className="hint">{t('مثال على شكل متابعة طلبك في طلباتي.')}</p>
          </article>
          <div className="sh-tiles">
            <Link href="/#market" className="sh-tile sh-tile-pay">
              <MIcon name="trending_up" size={20} />
              <span className="sh-bars" aria-hidden="true">
                {mids.slice(0, 4).map((m, i) => (
                  <i key={i} style={{ blockSize: `${Math.round((m / topMid) * 100)}%` }} />
                ))}
              </span>
              <span>{t('رواتب السوق')}</span>
            </Link>
            <div className="sh-tile sh-tile-ok">
              <MIcon name="verified_user" size={24} />
              <strong>{numberLabel(total, loc)}</strong>
              <span>{t('وظيفة متراجعة يدويًا ومتاحة دلوقتي')}</span>
            </div>
          </div>
          <p className="sh-company">
            {t('بتوظّف؟')} <Link href="/companies/join">{t('سجّل شركتك')} ←</Link>
          </p>
        </aside>
      </section>

      <section className="cat-tiles" aria-label={t('التخصصات')}>
        {(
          [
            ['software_development', 'code', '/jobs?category=software_development'],
            ['design', 'palette', '/jobs?category=design'],
            ['marketing', 'campaign', '/jobs?category=marketing'],
            ['accounting', 'account_balance', '/jobs?category=accounting'],
            ['ai_automation', 'smart_toy', '/jobs?category=ai_automation'],
          ] as const
        ).map(([c, icon, href]) => (
          <Link key={c} href={href}>
            <span className="cat-ico">
              <MIcon name={icon} size={22} />
            </span>
            {t(CATEGORY_LABELS[c] ?? c)}
          </Link>
        ))}
        <Link href="/internships" className="is-intern">
          <span className="cat-ico">
            <MIcon name="school" size={22} />
          </span>
          {t('تدريب مدفوع')}
        </Link>
      </section>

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
                {salaryLabel(job.salary, loc) ? <p className="salary">{salaryLabel(job.salary, loc)}</p> : null}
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
                <th scope="col">{t('المؤشر')}</th>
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
                  <td className="mk-bar">
                    <span>
                      <i style={{ inlineSize: `${Math.round(((r.mid[0] + r.mid[1]) / 2 / topMid) * 100)}%` }} />
                    </span>
                  </td>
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
        <span className="cta-eyebrow">{t('لأصحاب الأعمال والشركات')}</span>
        <h2>{t('بتوظّف؟ ابعتلنا احتياجك')}</h2>
        <p>{t('سيب بياناتك ونعمل لك حساب تنشر منه وظايفك.')}</p>
        <Link className="button" href="/companies/join">
          {t('سجّل شركتك')} <MIcon name="arrow_back" size={20} />
        </Link>
      </section>
    </main>
  );
}
