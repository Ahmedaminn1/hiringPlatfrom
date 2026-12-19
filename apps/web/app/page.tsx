import Link from 'next/link';
import { MIcon } from './material-icons';
import { ApiError, listPublicJobs, type PublicJob } from '../lib/api';
import { CATEGORY_LABELS } from '../lib/job-form';
import { getLangAndT } from '../lib/i18n/server';
import { daysSince, employmentLabel, numberLabel, salaryLabel, workplaceLabel } from '../lib/labels';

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
  const cities = [...new Set(jobs.map((j) => j.city).filter((c): c is string => Boolean(c)))];
  const featured = jobs[Math.floor(Math.random() * jobs.length)];
  const initial = (featured?.company_name ?? 'W').trim().charAt(0).toUpperCase();
  const topMid = Math.max(...MARKET_SALARIES.map((r) => (r.mid[0] + r.mid[1]) / 2));
  const rangeLabel = ([a, b]: [number, number]) => t('من {a} إلى {b}', { a: numberLabel(a, loc), b: numberLabel(b, loc) });
  return (
    <main id="top" className="stitch stitch-home flex-1">
      <section className="relative overflow-hidden bg-light-surface-container-lowest border-b border-light-outline-variant">
        <svg
          className="pointer-events-none absolute top-0 left-0 w-full h-full opacity-90"
          viewBox="0 0 1280 580"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <circle cx="140" cy="110" r="240" fill="#F2F4F4" />
          <circle cx="140" cy="110" r="170" stroke="#DBE4E5" strokeWidth="2" strokeDasharray="6 8" />
          <path d="M-40 520C80 390 230 390 350 520" stroke="#6CF8BB" strokeWidth="24" strokeLinecap="round" opacity="0.35" />
          <rect x="70" y="420" width="96" height="20" rx="10" fill="#0F5E63" opacity="0.12" />
          <g fill="#004549" opacity="0.14">
            <circle cx="420" cy="64" r="2.5" />
            <circle cx="444" cy="64" r="2.5" />
            <circle cx="468" cy="64" r="2.5" />
            <circle cx="492" cy="64" r="2.5" />
            <circle cx="420" cy="88" r="2.5" />
            <circle cx="444" cy="88" r="2.5" />
            <circle cx="468" cy="88" r="2.5" />
            <circle cx="492" cy="88" r="2.5" />
            <circle cx="420" cy="112" r="2.5" />
            <circle cx="444" cy="112" r="2.5" />
            <circle cx="468" cy="112" r="2.5" />
            <circle cx="492" cy="112" r="2.5" />
          </g>
        </svg>
        <div className="relative max-w-7xl mx-auto px-page-margin py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-surface-variant text-light-primary font-label text-label-md">
                <MIcon name="verified" size={14} fill className="text-light-secondary" />
                <span>{t('وظايف متراجعة قبل النشر')}</span>
              </span>
            </div>
            <div className="flex flex-col gap-gutter-md">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                {t('قدّم على شغلك الجاي في دقايق، وتابع طلبك خطوة بخطوة')}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                {t(
                  'فرص حقيقية في شركات موثوقة بمصر، من غير تقديم في فراغ أو روابط وهمية — حالة طلبك بتفضل قدامك من أول ما تبعت لحد المقابلة.',
                )}
              </p>
            </div>
            <form
              action="/jobs"
              method="get"
              role="search"
              className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
            >
              <div className="flex-1 flex items-center gap-gutter-sm px-3">
                <MIcon name="search" size={18} className="text-light-on-surface-variant" />
                <label htmlFor="hero-search" className="sr-only">
                  {t('ابحث عن وظيفة')}
                </label>
                <input
                  id="hero-search"
                  name="q"
                  type="search"
                  maxLength={100}
                  autoComplete="off"
                  placeholder={t('مثال: مبيعات، محاسبة، Frontend، محتوى...')}
                  className="w-full border-0 bg-transparent text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:ring-0 py-2.5 min-h-[44px]"
                />
              </div>
              <div className="hidden sm:block w-px h-7 bg-light-outline-variant"></div>
              <div className="flex items-center gap-gutter-xs px-3">
                <MIcon name="location_on" size={16} className="text-light-on-surface-variant" />
                <select
                  name="city"
                  aria-label={t('اختر المدينة')}
                  className="border-0 bg-transparent text-light-on-surface font-label text-label-lg focus:ring-0 py-2 pl-6 pr-2 min-h-[44px]"
                >
                  <option value="">{t('كل المدن')}</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
              >
                <MIcon name="search" size={18} />
                <span>{t('بحث')}</span>
              </button>
            </form>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">{t('الأكثر بحثاً:')}</span>
              {POPULAR.map((c) => (
                <Link
                  key={c}
                  href={`/jobs?category=${c}`}
                  className="inline-flex items-center min-h-[44px] px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:border-light-primary hover:text-light-primary transition-colors duration-state-change"
                >
                  <span>{t(CATEGORY_LABELS[c] ?? c)}</span>
                </Link>
              ))}
            </div>
            <div className="pt-gutter-xs flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-lg text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                  <MIcon name="check_circle" size={16} className="text-light-secondary" />
                  {t('دخول من غير باسورد')}
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                  <MIcon name="visibility" size={16} className="text-light-secondary" />
                  {t('حالة طلبك قدامك')}
                </span>
                <span className="inline-flex items-center gap-1.5 font-label text-label-md">
                  <MIcon name="shield" size={16} className="text-light-secondary" />
                  {t('شركات موثّقة')}
                </span>
              </div>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 min-h-[44px] font-label text-label-lg text-light-primary hover:underline"
              >
                {t('شوف كل الوظايف')}
                <MIcon name="arrow_back" size={16} />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative flex flex-col gap-gutter-md">
            <article className="relative rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-md flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-title-lg shrink-0">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-light-on-surface">{featured?.title ?? ''}</h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {featured?.company_name ? `${featured.company_name} • ` : ''}متابعة الطلب
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md shrink-0">
                  {t('تمت المشاهدة')}
                </span>
              </header>
              <div className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="w-7 h-7 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center">
                      <MIcon name="check" size={14} />
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface">{t('تم التقديم')}</span>
                  </div>
                  <div className="h-1 flex-1 rounded-full bg-light-secondary"></div>
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                      <MIcon name="manage_search" size={14} />
                    </span>
                    <span className="font-label text-label-sm text-light-primary">{t('تحت المراجعة')}</span>
                  </div>
                  <div className="h-1 flex-1 rounded-full bg-light-outline-variant"></div>
                  <div className="flex flex-col items-center gap-1 flex-1">
                    <span className="w-7 h-7 rounded-full bg-light-surface-container-highest text-light-on-surface-variant flex items-center justify-center">
                      <MIcon name="groups" size={14} />
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">{t('المقابلة')}</span>
                  </div>
                </div>
              </div>
            </article>
            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="rounded-lg bg-light-primary text-light-on-primary p-gutter-md flex flex-col justify-between gap-gutter-sm relative overflow-hidden">
                <svg className="absolute -bottom-4 -left-4 w-20 h-20 opacity-15" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                  <circle cx="40" cy="40" r="36" stroke="#6CF8BB" strokeWidth="8" />
                </svg>
                <MIcon name="verified_user" size={22} className="relative text-light-secondary-container" />
                <div className="relative">
                  <div className="font-headline text-headline-md tabular-nums text-light-on-primary">{numberLabel(total, loc)}</div>
                  <div className="font-label text-label-md text-light-on-primary">{t('وظيفة متراجعة يدويًا')}</div>
                </div>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant">{t('رواتب السوق')}</span>
                  <MIcon name="trending_up" size={18} className="text-light-secondary" />
                </div>
                <div className="flex items-end gap-1.5 h-10 pt-2" aria-hidden="true">
                  <div className="flex-1 h-4 rounded-sm bg-light-surface-variant"></div>
                  <div className="flex-1 h-6 rounded-sm bg-light-surface-variant"></div>
                  <div className="flex-1 h-8 rounded-sm bg-light-primary-container"></div>
                  <div className="flex-1 h-10 rounded-sm bg-light-secondary"></div>
                </div>
                <div className="font-label text-label-sm text-light-on-surface">{t('من أدلة مرتبات عامة')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-page-margin pt-12 pb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
          <Link
            href="/jobs?category=software_development"
            className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
              <MIcon name="code" size={18} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface group-hover:text-light-primary">{t('برمجة وتطوير')}</span>
          </Link>
          <Link
            href="/jobs?category=design"
            className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
              <MIcon name="palette" size={18} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface group-hover:text-light-primary">{t('تصميم UI/UX')}</span>
          </Link>
          <Link
            href="/jobs?category=marketing"
            className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
              <MIcon name="campaign" size={18} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface group-hover:text-light-primary">{t('تسويق ومبيعات')}</span>
          </Link>
          <Link
            href="/jobs?category=accounting"
            className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
              <MIcon name="account_balance" size={18} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface group-hover:text-light-primary">{t('محاسبة ومالية')}</span>
          </Link>
          <Link
            href="/jobs?category=ai_automation"
            className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="w-10 h-10 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
              <MIcon name="smart_toy" size={18} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface group-hover:text-light-primary">{t('ذكاء اصطناعي')}</span>
          </Link>
          <Link
            href="/internships"
            className="group rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
          >
            <span className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <MIcon name="school" size={18} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface group-hover:text-light-primary">{t('تدريب مدفوع')}</span>
          </Link>
        </div>
      </section>
      {jobs.length > 0 ? (
        <section id="jobs" className="max-w-7xl mx-auto px-page-margin py-12 flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-light-on-surface">{t('أحدث الوظايف')}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('فرص متراجعة ومحدّثة من شركات موثوقة في مصر')}</p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change self-start sm:self-auto"
            >
              <span>{t('شوف الوظايف')}</span>
              <MIcon name="arrow_back" size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {jobs.map((job) => {
              const salary = salaryLabel(job.salary, loc);
              const days = daysSince(job.published_at);
              const fresh = days !== null && days <= 3;
              return (
                <Link
                  key={job.id}
                  href={`/jobs/${encodeURIComponent(job.slug)}`}
                  className="group h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary hover:shadow-md transition-colors duration-state-change ease-state-change"
                >
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      {job.has_logo ? (
                        <img
                          src={`/logo/${job.id}`}
                          alt=""
                          width={48}
                          height={48}
                          loading="lazy"
                          className="w-12 h-12 rounded-md object-cover shrink-0"
                        />
                      ) : (
                        <span className="w-12 h-12 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-lg shrink-0">
                          {(job.company_name ?? 'W').trim().charAt(0)}
                        </span>
                      )}
                      <div className="flex flex-col gap-0.5">
                        <h3 className="font-title text-title-lg text-light-on-surface group-hover:text-light-primary">{job.title}</h3>
                        <p className="font-body text-body-md text-light-on-surface-variant">{job.company_name ?? t('شركة غير معلنة')}</p>
                      </div>
                    </div>
                    {fresh ? (
                      <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {t('جديدة')}
                      </span>
                    ) : null}
                  </header>
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    {[job.city, t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].filter(Boolean).map((x, i) => (
                      <span
                        key={i}
                        className={`px-3 py-1 rounded-full font-label text-label-md ${i === 2 && job.workplace === 'remote' ? 'bg-light-surface-variant text-light-primary' : 'bg-light-surface-container-low text-light-on-surface-variant'}`}
                      >
                        {x}
                      </span>
                    ))}
                  </div>
                  <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface tabular-nums">{salary ?? t('المرتب غير معلن')}</span>
                    <span
                      className={`font-label text-label-sm ${(job.applicants ?? 0) > 0 ? 'text-light-on-surface-variant' : 'text-light-secondary'}`}
                    >
                      {(job.applicants ?? 0) > 0
                        ? t('{n} قدّموا على الوظيفة دي', { n: numberLabel(job.applicants ?? 0, loc) })
                        : t('كن أول المتقدمين')}
                    </span>
                  </footer>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
      <section id="market" className="max-w-7xl mx-auto px-page-margin py-8 flex flex-col gap-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg text-light-on-surface">{t('رواتب السوق في مصر (تقريبية)')}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              {t('بالجنيه في الشهر، من أدلة مرتبات عامة على النت. تقديرات للاسترشاد وتختلف من مصدر للتاني.')}
            </p>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface-variant self-start">
            <MIcon name="analytics" size={16} className="text-light-primary" />
            {t('مقارنة المبتدئ والخبرة المتوسطة')}
          </span>
        </div>
        <div className="w-full overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                  <span>{t('الوظيفة')}</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                  <span>{t('مبتدئ (ج.م)')}</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                  <span>{t('خبرة متوسطة (ج.م)')}</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                  <span>{t('المؤشر')}</span>
                </th>
                <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                  <span>{t('المصدر')}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {MARKET_SALARIES.map((r) => (
                <tr key={r.title} className="hover:bg-light-surface-container-low transition-colors duration-state-change">
                  <td className="px-gutter-lg py-3.5 font-title text-title-md text-light-on-surface">
                    <bdi>{r.title}</bdi>
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md text-light-on-surface-variant tabular-nums">
                    <span>{rangeLabel(r.junior)}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5 font-body text-body-md text-light-on-surface tabular-nums">
                    <span>{rangeLabel(r.mid)}</span>
                  </td>
                  <td className="px-gutter-lg py-3.5 w-36">
                    <div className="h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary"
                        style={{ width: `${Math.round(((r.mid[0] + r.mid[1]) / 2 / topMid) * 100)}%` }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-gutter-lg py-3.5 font-label text-label-md text-light-primary">
                    <a
                      className="inline-flex items-center min-h-[44px] underline"
                      href={r.source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {r.source.name}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section id="employer" className="max-w-7xl mx-auto px-page-margin py-12">
        <div className="relative overflow-hidden rounded-xl bg-light-primary text-light-on-primary p-gutter-xl lg:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-gutter-xl">
          <svg
            className="pointer-events-none absolute left-0 top-0 h-full w-80 opacity-25"
            viewBox="0 0 320 220"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="60" cy="180" r="140" stroke="#6CF8BB" strokeWidth="24" />
            <circle cx="220" cy="30" r="70" fill="#0F5E63" />
          </svg>
          <div className="relative flex flex-col gap-gutter-sm max-w-2xl">
            <span className="font-label text-label-md text-light-secondary-container">{t('لأصحاب الأعمال والشركات')}</span>
            <h2 className="font-headline text-headline-lg text-balance">
              {t('بتوظف في شركتك؟ انشر وظايفك واستقبل مرشحين جاهزين في دقائق')}
            </h2>
            <p className="font-body text-body-md text-light-on-primary-container">
              {t('لوحة تحكم واضحة لإدارة الطلبات، القائمة المختصرة، وتوثيق حساب شركتك بدون تعقيد.')}
            </p>
          </div>
          <div className="relative flex flex-wrap items-center gap-gutter-md shrink-0">
            <Link
              href="/companies/join"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-md bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-95 transition-opacity duration-state-change"
            >
              <span>{t('سجّل شركتك دلوقتي')}</span>
              <MIcon name="arrow_back" size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
