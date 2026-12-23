import { GenderBadge } from './gender-badge';
import Link from 'next/link';
import { MIcon } from './material-icons';
import { CompanyLogo } from './me/applications/company-logo';
import { Progress } from './me/applications/progress';
import { listMyApplications, type MyApplication } from '../lib/candidate';
import { accessTokenOrNull } from '../lib/session';
import { ApiError, listPublicJobs, type PublicJob } from '../lib/api';
import { CATEGORY_LABELS } from '../lib/job-form';
import { getLangAndT } from '../lib/i18n/server';
import { PostedBadge } from './posted-badge';
import { MARKET_SALARIES } from '../lib/market-salaries';
import { employmentLabel, numberLabel, salaryLabel, workplaceLabel } from '../lib/labels';

export const dynamic = 'force-dynamic';

const POPULAR = ['social_media', 'content', 'design', 'sales', 'accounting', 'customer_service'];

const TOP_PAY = [...MARKET_SALARIES].sort((a, b) => b.mid[1] - a.mid[1]).slice(0, 6);
const TOP_PAY_MAX = TOP_PAY[0]?.mid[1] ?? 1;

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

/** The candidate's most recent sent application, for the tracker on the front page; nothing when signed out or none yet. */
async function lastApplication(): Promise<MyApplication | null> {
  const token = await accessTokenOrNull();
  if (!token) return null;
  const r = await listMyApplications(token).catch(() => null);
  if (!r?.ok) return null;
  const sent = r.data.filter((a) => a.submitted_at);
  sent.sort((x, y) => String(y.submitted_at).localeCompare(String(x.submitted_at)));
  return sent[0] ?? null;
}

export default async function Home() {
  const loc = await getLangAndT();
  const { t } = loc;
  const { items: jobs, total } = await latestJobs();
  const cities = [...new Set(jobs.map((j) => j.city).filter((c): c is string => Boolean(c)))];
  const last = await lastApplication();
  const rangeLabel = ([a, b]: [number, number]) => t('من {a} إلى {b}', { a: numberLabel(a, loc), b: numberLabel(b, loc) });
  return (
    <main id="top" className="stitch stitch-home flex-1">
      <section className="pro-hero">
        <div className="pro-wrap pro-hero-grid">
          <div className="pro-hero-main">
            <p className="pro-eyebrow">
              <MIcon name="verified" size={16} fill />
              <span>{t('وظايف متراجعة قبل النشر')}</span>
            </p>
            <h1>{t('قدم على شغلك الجاي في دقايق، وتابع طلبك خطوة بخطوة')}</h1>
            <p className="pro-lead">
              {t(
                'فرص حقيقية في شركات موثوقة بمصر، من غير تقديم في فراغ أو روابط وهمية — حالة طلبك بتفضل قدامك من أول ما تبعت لحد المقابلة.',
              )}
            </p>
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
              <div className="hidden sm:flex items-center gap-gutter-xs px-3">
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
            <div className="pro-popular">
              <span>{t('الأكثر بحثا:')}</span>
              {POPULAR.map((c) => (
                <Link key={c} href={`/jobs?category=${c}`}>
                  {t(CATEGORY_LABELS[c] ?? c)}
                </Link>
              ))}
            </div>
          </div>
          <aside className="pro-track">
            {last ? (
              <Link href="/me/applications" className="flex flex-col gap-gutter-md" aria-label={t('طلباتي')}>
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <CompanyLogo jobId={last.job.id} name={last.job.company_name ?? 'W'} hasLogo={last.job.has_logo === true} />
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-light-on-surface">
                        <bdi>{last.job.title}</bdi>
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        <bdi>{last.job.company_name ?? t('شركة غير معلنة')}</bdi>
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md shrink-0">
                    {t(last.status_label_ar)}
                  </span>
                </header>
                <Progress status={last.status} />
              </Link>
            ) : (
              <>
                <header className="flex items-center gap-gutter-sm">
                  <span
                    className="w-12 h-12 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <MIcon name="manage_search" size={22} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-title text-title-md text-light-on-surface">{t('تابع طلباتك هنا')}</h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {t('أول ما تقدم على وظيفة، هتشوف وصلت لحد فين.')}
                    </p>
                  </div>
                </header>
                <Progress status="" idle />
              </>
            )}
            <Link href="/jobs" className="pro-count">
              <strong>{numberLabel(total, loc)}</strong>
              <span>{t('وظيفة متراجعة يدويا')}</span>
              <MIcon name="arrow_back" size={20} />
            </Link>
          </aside>
        </div>
        <ul className="pro-wrap pro-trust">
          <li>
            <MIcon name="check_circle" size={18} />
            {t('دخول من غير باسورد')}
          </li>
          <li>
            <MIcon name="visibility" size={18} />
            {t('حالة طلبك قدامك')}
          </li>
          <li>
            <MIcon name="shield" size={18} />
            {t('شركات موثقة')}
          </li>
        </ul>
      </section>
      <section className="pro-wrap pro-cats">
        <Link href="/jobs?category=software_development" className="pro-cat" data-tone="teal">
          <MIcon name="code" size={24} />
          <span>{t('برمجة وتطوير')}</span>
        </Link>
        <Link href="/jobs?category=design" className="pro-cat" data-tone="plum">
          <MIcon name="palette" size={24} />
          <span>{t('تصميم UI/UX')}</span>
        </Link>
        <Link href="/jobs?category=marketing" className="pro-cat" data-tone="copper">
          <MIcon name="campaign" size={24} />
          <span>{t('تسويق ومبيعات')}</span>
        </Link>
        <Link href="/jobs?category=accounting" className="pro-cat" data-tone="olive">
          <MIcon name="account_balance" size={24} />
          <span>{t('محاسبة ومالية')}</span>
        </Link>
        <Link href="/jobs?category=ai_automation" className="pro-cat" data-tone="steel">
          <MIcon name="smart_toy" size={24} />
          <span>{t('ذكاء اصطناعي')}</span>
        </Link>
        <Link href="/internships" className="pro-cat" data-tone="mint">
          <MIcon name="school" size={24} />
          <span>{t('تدريب مدفوع')}</span>
        </Link>
      </section>
      {jobs.length > 0 ? (
        <section id="jobs" className="pro-wrap pro-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-light-on-surface">{t('أحدث الوظايف')}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('فرص متراجعة ومحدثة من شركات موثوقة في مصر')}</p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change self-start sm:self-auto"
            >
              <span>{t('شوف الوظايف')}</span>
              <MIcon name="arrow_back" size={16} />
            </Link>
          </div>
          <div className="pro-joblist">
            {jobs.map((job) => {
              const salary = salaryLabel(job.salary, loc);
              return (
                <article key={job.id} className="home-job group relative h-full flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      {(() => {
                        const mark = job.has_logo ? (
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
                        );
                        return job.company_name ? (
                          <Link
                            href={`/jobs/${encodeURIComponent(job.slug)}/company`}
                            className="company-logo-link"
                            aria-label={job.company_name}
                          >
                            {mark}
                          </Link>
                        ) : (
                          mark
                        );
                      })()}
                      <div className="flex flex-col gap-0.5">
                        <h3
                          dir="auto"
                          className="home-job-title font-title text-title-lg text-light-on-surface group-hover:text-light-primary"
                        >
                          <Link href={`/jobs/${encodeURIComponent(job.slug)}`} className="card-stretch">
                            <bdi>{job.title}</bdi>
                          </Link>
                        </h3>
                        <p className="card-company">
                          <bdi>{job.company_name ?? t('شركة غير معلنة')}</bdi>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
                      <GenderBadge code={job.gender_pref} t={t} />
                    </div>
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
                    <PostedBadge at={job.published_at} loc={loc} />
                  </div>
                  <footer className="mt-auto pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-lg text-light-on-surface tabular-nums">{salary ?? t('المرتب غير معلن')}</span>
                    <span
                      className={`font-label text-label-sm ${(job.applicants ?? 0) > 0 ? 'text-light-on-surface-variant' : 'text-light-secondary'}`}
                    >
                      {(job.applicants ?? 0) > 0
                        ? t('{n} قدموا على الوظيفة دي', { n: numberLabel(job.applicants ?? 0, loc) })
                        : t('كن أول المتقدمين')}
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
      <section id="market" className="pro-wrap pro-section">
        <div className="pro-head">
          <div>
            <h2>{t('رواتب السوق في مصر (تقريبية)')}</h2>
            <p>{t('بالجنيه في الشهر، من أدلة مرتبات عامة على النت. تقديرات للاسترشاد وتختلف من مصدر للتاني.')}</p>
          </div>
          <Link href="/salaries" className="pro-more">
            <span>{t('شوف كل الرواتب')}</span>
            <MIcon name="arrow_back" size={16} />
          </Link>
        </div>
        <ol className="pro-pay">
          {TOP_PAY.map((r) => (
            <li key={r.title}>
              <bdi className="pro-pay-title">{r.title}</bdi>
              <span className="pro-pay-bar" aria-hidden="true">
                <i style={{ inlineSize: `${Math.round((r.mid[1] / TOP_PAY_MAX) * 100)}%` }} />
              </span>
              <span className="pro-pay-range">{rangeLabel(r.mid)}</span>
              <a href={r.source.href} target="_blank" rel="noopener noreferrer">
                {r.source.name}
              </a>
            </li>
          ))}
        </ol>
        <p className="pro-note">{t('المرتبات دي لخبرة متوسطة.')}</p>
      </section>
      <section id="employer" className="pro-employer">
        <div className="pro-wrap">
          <div>
            <p className="pro-eyebrow">{t('لأصحاب الأعمال والشركات')}</p>
            <h2>{t('بتوظف في شركتك؟ انشر وظايفك واستقبل مرشحين جاهزين في دقائق')}</h2>
            <p>{t('لوحة تحكم واضحة لإدارة الطلبات، القائمة المختصرة، وتوثيق حساب شركتك بدون تعقيد.')}</p>
          </div>
          <Link href="/companies/join" className="pro-cta">
            <span>{t('سجل شركتك دلوقتي')}</span>
            <MIcon name="arrow_back" size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
