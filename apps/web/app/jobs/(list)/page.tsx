import { GenderBadge } from '../../gender-badge';
import Link from 'next/link';
import { MIcon } from '../../material-icons';
import { ApiError, listPublicJobs, type JobsPage, type JobsQuery } from '../../../lib/api';
import { CATEGORIES, CATEGORY_LABELS } from '../../../lib/job-form';
import { daysSince, employmentLabel, genderLabel, numberLabel, salaryLabel, workplaceLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';
import { msg } from '../../../lib/i18n/lang';
import { SaveButton } from '../../save-button';
import { savedAmong } from '../../../lib/saved-jobs';
import { accessTokenOrNull } from '../../../lib/session';
import { LiveSearchForm } from './live-search';
import { highlight } from '../../../lib/highlight';

const TYPES = ['full_time', 'part_time', 'freelance'];
const PLACES = ['onsite', 'remote', 'hybrid'];
const POSTED = ['1', '7', '30'];
const GENDERS = ['male', 'female'];
const SALARIES = ['5000', '8000', '12000', '20000'];
const postedLabel = (v: string) => (v === '1' ? msg('آخر 24 ساعة') : v === '7' ? msg('آخر أسبوع') : msg('آخر شهر'));

// Read on every request: a job can close at any minute, so nothing here is cached.
export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function Jobs({ searchParams }: { searchParams: Promise<Params> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const params = await searchParams;
  const query: JobsQuery = {};
  for (const key of ['q', 'category', 'city', 'employment_type', 'workplace', 'gender', 'posted', 'min_salary', 'cursor'] as const)
    query[key] = first(params[key]);

  let page: JobsPage | null = null;
  let failed = false;
  try {
    page = await listPublicJobs(query);
  } catch (e) {
    failed = true;
    // The reason is for the logs of the web Worker; the visitor only sees that it did not load.
    console.error(
      JSON.stringify({
        event: 'jobs_load_failed',
        reason: e instanceof ApiError ? e.message : 'unknown',
        status: e instanceof ApiError ? e.status : undefined,
      }),
    );
  }

  const q = query.q;
  // What the visitor chose, kept when they change one thing.
  const chosen: Record<string, string> = {};
  for (const key of ['q', 'category', 'city', 'employment_type', 'workplace', 'gender', 'posted', 'min_salary'] as const)
    if (query[key]) chosen[key] = query[key];
  const href = (change: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...chosen, ...change })) if (v) next.set(k, v);
    return next.size ? `/jobs?${next}` : '/jobs';
  };
  const here = href({});
  const saved = await savedAmong(page?.items.map((j) => j.id) ?? [], await accessTokenOrNull());
  const groups = [
    { key: 'employment_type' as const, title: t('نوع الدوام'), values: TYPES, label: employmentLabel },
    { key: 'workplace' as const, title: t('مكان العمل'), values: PLACES, label: workplaceLabel },
    { key: 'gender' as const, title: t('الوظيفة لمين؟'), values: GENDERS, label: (g: string) => genderLabel(g) ?? g },
    { key: 'category' as const, title: t('التخصص'), values: CATEGORIES, label: (c: string) => CATEGORY_LABELS[c] ?? c },
    { key: 'posted' as const, title: t('وقت النشر'), values: POSTED, label: postedLabel },
    {
      key: 'min_salary' as const,
      title: t('المرتب'),
      values: SALARIES,
      label: () => msg('من {n} جنيه'),
      params: (v: string) => ({ n: numberLabel(Number(v), loc) }),
    },
  ];
  const filtered = Object.keys(chosen).length > 0;
  // The searched words are already in the box above, so they get no removable tag of their own.
  const chips = Object.entries(chosen).filter(([k]) => k !== 'q');
  const cities = Object.entries(page?.facets?.city ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => c);
  const activeLabel = (k: string, v: string): string => {
    if (k === 'city') return v;
    if (k === 'category') return t(CATEGORY_LABELS[v] ?? v);
    if (k === 'employment_type') return t(employmentLabel(v));
    if (k === 'workplace') return t(workplaceLabel(v));
    if (k === 'gender') return t(genderLabel(v) ?? v);
    if (k === 'posted') return t(postedLabel(v));
    return t('من {n} جنيه', { n: numberLabel(Number(v), loc) });
  };

  return (
    <main id="jobs-list" className="stitch flex-1">
      <section className="relative overflow-hidden bg-light-surface-container-lowest border-b border-light-outline-variant">
        <svg
          className="pointer-events-none absolute top-0 left-0 w-96 h-full opacity-70"
          viewBox="0 0 400 220"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="80" cy="40" r="140" style={{ fill: 'var(--surface-2)' }} />
          <path d="M-20 200C60 120 150 120 230 200" stroke="#6CF8BB" strokeWidth="18" strokeLinecap="round" opacity="0.35" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-page-margin py-8 flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الوظايف المتاحة')}</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('بتدور على تدريب مدفوع؟')}{' '}
                <Link href="/internships" className="inline-flex items-center min-h-[44px] text-light-primary font-label hover:underline">
                  {t('شوف التدريب المدفوع')}
                </Link>
              </p>
            </div>
            {page && page.items.length > 0 ? (
              <span
                className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start"
                aria-live="polite"
              >
                {t('{n} وظيفة', { n: numberLabel(page.total ?? page.items.length, loc) })}
              </span>
            ) : null}
          </div>
          <LiveSearchForm
            action="/jobs"
            method="get"
            role="search"
            className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm"
          >
            {Object.entries(chosen)
              .filter(([k]) => k !== 'q' && k !== 'city')
              .map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}
            <div className="flex-1 flex items-center gap-gutter-sm px-3">
              <MIcon name="search" size={18} className="text-light-on-surface-variant" />
              <input
                id="q"
                name="q"
                type="search"
                defaultValue={q ?? ''}
                maxLength={100}
                autoComplete="off"
                placeholder={t('دور على وظيفة، شركة، أو مهارة...')}
                aria-label={t('دور على وظيفة')}
                className="w-full border-0 bg-transparent text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:ring-0 py-2 min-h-[44px]"
              />
            </div>
            {cities.length > 0 || query.city ? (
              <>
                <div className="hidden sm:block w-px h-7 bg-light-outline-variant"></div>
                <select
                  key={query.city ?? ''}
                  name="city"
                  defaultValue={query.city ?? ''}
                  aria-label={t('المدينة')}
                  className="border-0 bg-transparent text-light-on-surface font-label text-label-lg focus:ring-0 py-2 px-3 min-h-[44px]"
                >
                  <option value="">{t('كل المدن')}</option>
                  {(query.city && !cities.includes(query.city) ? [query.city, ...cities] : cities).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </>
            ) : null}
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-xl py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              <span>{t('بحث')}</span>
            </button>
          </LiveSearchForm>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-8 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <nav
          className="jobs-filters lg:col-span-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg"
          aria-label={t('نوع الشغل')}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-light-on-surface">{t('فلترة')}</h2>
            {filtered ? (
              <Link href="/jobs" className="font-label text-label-md text-light-primary hover:underline">
                {t('مسح الكل')}
              </Link>
            ) : null}
          </div>
          {groups.map((g, gi) => (
            <div
              key={g.key}
              className={`flex flex-col gap-gutter-sm ${gi > 0 ? 'border-t border-light-outline-variant pt-gutter-md' : ''}`}
            >
              <h3 className="font-label text-label-md text-light-on-surface-variant">{g.title}</h3>
              {g.key === 'category' ? (
                <div className="flex flex-wrap gap-gutter-xs">
                  {g.values.slice(0, 8).map((v) => {
                    const on = query[g.key] === v;
                    return (
                      <Link
                        key={v}
                        href={href({ [g.key]: on ? undefined : v })}
                        aria-current={on ? 'true' : undefined}
                        className={`inline-flex items-center min-h-[44px] px-3 py-1 rounded-full font-label text-label-sm ${on ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'}`}
                      >
                        {t(g.label(v))}
                      </Link>
                    );
                  })}
                  <details className="w-full" open={query.category ? !g.values.slice(0, 8).includes(query.category) : undefined}>
                    <summary className="cursor-pointer font-label text-label-md text-light-primary">{t('كل التخصصات')}</summary>
                    <div className="flex flex-wrap gap-gutter-xs pt-gutter-sm">
                      {g.values.slice(8).map((v) => {
                        const on = query[g.key] === v;
                        return (
                          <Link
                            key={v}
                            href={href({ [g.key]: on ? undefined : v })}
                            aria-current={on ? 'true' : undefined}
                            className={`inline-flex items-center min-h-[44px] px-3 py-1 rounded-full font-label text-label-sm ${on ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'}`}
                          >
                            {t(g.label(v))}
                          </Link>
                        );
                      })}
                    </div>
                  </details>
                </div>
              ) : (
                g.values.map((v) => {
                  const on = query[g.key] === v;
                  return (
                    <Link
                      key={v}
                      href={href({ [g.key]: on ? undefined : v })}
                      aria-current={on ? 'true' : undefined}
                      className={`flex items-center gap-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface ${g.key === 'min_salary' ? 'tabular-nums' : ''}`}
                    >
                      <span
                        className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${on ? 'bg-light-primary border-light-primary text-light-on-primary' : 'border-light-outline'}`}
                      >
                        {on ? <MIcon name="check" size={12} /> : null}
                      </span>
                      {t(g.label(v), (g as { params?: (v: string) => Record<string, string> }).params?.(v))}
                    </Link>
                  );
                })
              )}
            </div>
          ))}
        </nav>
        <div className="lg:col-span-9 flex flex-col gap-gutter-md">
          {chips.length > 0 ? (
            <ul className="flex flex-wrap gap-gutter-xs" aria-label={t('الفلاتر المختارة')}>
              {chips.map(([k, v]) => (
                <li key={k}>
                  <Link
                    href={href({ [k]: undefined })}
                    aria-label={t('شيل الفلتر {name}', { name: activeLabel(k, v) })}
                    className="inline-flex items-center gap-gutter-xs px-3 py-1 rounded-full bg-light-surface-variant text-light-primary font-label text-label-md"
                  >
                    {activeLabel(k, v)} <span aria-hidden="true">×</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          {failed ? (
            <section
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col items-start gap-gutter-md"
              role="alert"
            >
              <p className="font-body text-body-md text-light-on-surface">{t('مقدرناش نحمل الوظايف دلوقتي. جرب تاني.')}</p>
              <Link
                className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"
                href={here}
              >
                {t('حاول تاني')}
              </Link>
            </section>
          ) : page && page.items.length > 0 ? (
            <>
              {page.items.map((job) => {
                const salary = salaryLabel(job.salary, loc);
                const days = daysSince(job.published_at);
                const posted =
                  days === null
                    ? null
                    : days === 0
                      ? t('اتنشرت النهارده')
                      : days === 1
                        ? t('اتنشرت امبارح')
                        : days < 30
                          ? t('اتنشرت من {n} يوم', { n: numberLabel(days, loc) })
                          : t('اتنشرت من أكتر من شهر');
                const company = job.company_name ?? t('شركة غير معلنة');
                return (
                  <article
                    key={job.id}
                    className="group relative rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md hover:border-light-primary hover:shadow-md transition-colors duration-state-change"
                  >
                    <div className="flex items-start justify-between gap-gutter-md">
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
                              {company.trim().charAt(0)}
                            </span>
                          );
                          return job.company_name ? (
                            <Link href={`/jobs/${encodeURIComponent(job.slug)}/company`} className="company-logo-link" aria-label={company}>
                              {mark}
                            </Link>
                          ) : (
                            mark
                          );
                        })()}
                        <Link href={`/jobs/${encodeURIComponent(job.slug)}`} className="card-stretch flex flex-col gap-0.5">
                          <h2 className="font-title text-title-lg text-light-on-surface group-hover:text-light-primary">
                            <bdi>{highlight(job.title, q)}</bdi>
                          </h2>
                          <p className="card-company">
                            <bdi>{job.company_name ? highlight(company, q) : company}</bdi>
                            {posted ? <span className="card-posted"> • {posted}</span> : null}
                          </p>
                        </Link>
                      </div>
                      <div className="card-actions flex flex-wrap items-center justify-end gap-gutter-sm shrink-0">
                        {days !== null && days <= 2 ? (
                          <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                            {t('جديدة')}
                          </span>
                        ) : null}
                        <GenderBadge code={job.gender_pref} t={t} />
                        <SaveButton jobId={job.id} saved={saved.has(job.id)} next={here} variant="stitch" />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      {[job.city, t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].filter(Boolean).map((x, i) => (
                        <span
                          key={i}
                          className={`px-3 py-1 rounded-full font-label text-label-md ${i === 2 && job.workplace !== 'onsite' ? 'bg-light-surface-variant text-light-primary' : 'bg-light-surface-container-low text-light-on-surface-variant'}`}
                        >
                          {x}
                        </span>
                      ))}
                    </div>
                    <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">{salary ?? t('المرتب غير معلن')}</span>
                      <span
                        className={`font-label text-label-sm ${(job.applicants ?? 0) > 0 ? 'text-light-on-surface-variant' : 'text-light-secondary'}`}
                      >
                        {(job.applicants ?? 0) > 0
                          ? t('{n} قدموا على الوظيفة دي', { n: numberLabel(job.applicants ?? 0, loc) })
                          : t('كن أول المتقدمين')}
                      </span>
                    </div>
                  </article>
                );
              })}
              {page.next_cursor ? (
                <Link
                  className="self-center inline-flex items-center min-h-[44px] px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
                  href={href({ cursor: page.next_cursor })}
                >
                  {t('شوف وظايف أكتر')}
                </Link>
              ) : null}
            </>
          ) : (
            <section
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col items-start gap-gutter-md"
              aria-live="polite"
            >
              <p className="font-body text-body-md text-light-on-surface">
                {filtered ? t('مفيش وظايف بتطابق بحثك. جرب كلمة تانية.') : t('مفيش وظايف متاحة دلوقتي. ارجع تاني قريب.')}
              </p>
              <Link
                className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg"
                href={filtered ? '/jobs' : '/'}
              >
                {filtered ? t('شوف كل الوظايف') : t('الرئيسية')}
              </Link>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
