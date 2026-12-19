import Link from 'next/link';
import { MIcon } from '../../material-icons';
import { CompanyAvatar } from '../../company-avatar';
import { CompanyHover } from '../../company-hover';
import { Applicants } from '../../applicants';
import { ApiError, listPublicJobs, type JobsPage, type JobsQuery } from '../../../lib/api';
import { CATEGORIES, CATEGORY_LABELS } from '../../../lib/job-form';
import { daysSince, employmentLabel, numberLabel, salaryLabel, workplaceLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';
import { msg } from '../../../lib/i18n/lang';
import { SaveButton } from '../../save-button';
import { savedAmong } from '../../../lib/saved-jobs';
import { accessTokenOrNull } from '../../../lib/session';

const TYPES = ['full_time', 'part_time', 'freelance'];
const PLACES = ['onsite', 'remote', 'hybrid'];
const POSTED = ['1', '7', '30'];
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
  for (const key of ['q', 'category', 'city', 'employment_type', 'workplace', 'posted', 'min_salary', 'cursor'] as const)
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
  for (const key of ['q', 'category', 'city', 'employment_type', 'workplace', 'posted', 'min_salary'] as const)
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
  const cities = Object.entries(page?.facets?.city ?? {})
    .sort((a, b) => b[1] - a[1])
    .map(([c]) => c);
  const activeLabel = (k: string, v: string): string => {
    if (k === 'q') return `“${v}”`;
    if (k === 'city') return v;
    if (k === 'category') return t(CATEGORY_LABELS[v] ?? v);
    if (k === 'employment_type') return t(employmentLabel(v));
    if (k === 'workplace') return t(workplaceLabel(v));
    if (k === 'posted') return t(postedLabel(v));
    return t('من {n} جنيه', { n: numberLabel(Number(v), loc) });
  };

  return (
    <main className="jobs-page">
      <header className="jl-head">
        <div className="jl-title">
          <div>
            <h1>{t('الوظايف المتاحة')}</h1>
            <p className="hint">
              {t('بتدوّر على تدريب مدفوع؟')} <Link href="/internships">{t('شوف التدريب المدفوع')}</Link>
            </p>
          </div>
          {page && page.items.length > 0 ? (
            <span className="jl-count" aria-live="polite">
              {t('{n} وظيفة', { n: numberLabel(page.total ?? page.items.length, loc) })}
            </span>
          ) : null}
        </div>
        <form action="/jobs" method="get" className="sh-search" role="search">
          {Object.entries(chosen)
            .filter(([k]) => k !== 'q' && k !== 'city')
            .map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <label className="sh-q">
            <MIcon name="search" size={24} />
            <span className="sr-only">{t('دوّر على وظيفة')}</span>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q ?? ''}
              maxLength={100}
              autoComplete="off"
              placeholder={t('دوّر على وظيفة')}
            />
          </label>
          {cities.length > 0 || query.city ? (
            <label className="sh-city">
              <MIcon name="location_on" size={22} />
              <select name="city" defaultValue={query.city ?? ''} aria-label={t('المدينة')}>
                <option value="">{t('كل المدن')}</option>
                {(query.city && !cities.includes(query.city) ? [query.city, ...cities] : cities).map((c) => (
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
      </header>

      {filtered ? (
        <ul className="active-filters" aria-label={t('الفلاتر المختارة')}>
          {Object.entries(chosen).map(([k, v]) => (
            <li key={k}>
              <Link href={href({ [k]: undefined })} aria-label={t('شيل الفلتر {name}', { name: activeLabel(k, v) })}>
                {activeLabel(k, v)} <span aria-hidden="true">×</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="browse">
        <nav className="browse-filters" aria-label={t('نوع الشغل')}>
          <div className="filter-head">
            <strong>{t('فلترة')}</strong>
            {filtered ? <Link href="/jobs">{t('مسح الكل')}</Link> : null}
          </div>
          {groups.map((g) => (
            <div key={g.key} className="filter-group">
              <p>{g.title}</p>
              <div>
                {g.values.map((v) => {
                  const on = query[g.key] === v;
                  return (
                    <Link key={v} href={href({ [g.key]: on ? undefined : v })} aria-current={on ? 'true' : undefined}>
                      {t(g.label(v), g.params?.(v))}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="results">
          {failed ? (
            <section className="state" role="alert">
              <p>{t('مقدرناش نحمّل الوظايف دلوقتي. جرّب تاني.')}</p>
              <Link className="button" href={here}>
                {t('حاول تاني')}
              </Link>
            </section>
          ) : page && page.items.length > 0 ? (
            <>
              <ul className="jobs" aria-label={t('نتايج البحث')}>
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
                  return (
                    <li key={job.id} className="job card-job">
                      {job.company_name ? (
                        <CompanyHover slug={job.slug} name={job.company_name}>
                          <CompanyAvatar jobId={job.id} name={job.company_name} hasLogo={job.has_logo} />
                        </CompanyHover>
                      ) : (
                        <CompanyAvatar jobId={job.id} name={t('شركة غير معلنة')} hasLogo={job.has_logo} />
                      )}
                      <h2>
                        <Link href={`/jobs/${encodeURIComponent(job.slug)}`}>{job.title}</Link>
                      </h2>
                      <p className="company">
                        {job.company_name ? (
                          <CompanyHover slug={job.slug} name={job.company_name}>
                            <span className="company-name">{job.company_name}</span>
                          </CompanyHover>
                        ) : (
                          t('شركة غير معلنة')
                        )}
                      </p>
                      {days !== null && days <= 2 ? <span className="badge-new">{t('جديدة')}</span> : null}
                      <p className="facts chips">
                        {[job.city, t(employmentLabel(job.employment_type)), t(workplaceLabel(job.workplace))].map((x, i) => (
                          <span key={i}>{x}</span>
                        ))}
                      </p>
                      {salary ? <p className="salary">{salary}</p> : null}
                      {posted ? <p className="posted">{posted}</p> : null}
                      <Applicants n={job.applicants} />
                      <SaveButton jobId={job.id} saved={saved.has(job.id)} next={here} corner />
                    </li>
                  );
                })}
              </ul>
              {page.next_cursor ? (
                <Link className="button secondary" href={href({ cursor: page.next_cursor })}>
                  {t('شوف وظايف أكتر')}
                </Link>
              ) : null}
            </>
          ) : (
            <section className="state" aria-live="polite">
              <p>{filtered ? t('مفيش وظايف بتطابق بحثك. جرّب كلمة تانية.') : t('مفيش وظايف متاحة دلوقتي. ارجع تاني قريب.')}</p>
              <Link className="button secondary" href={filtered ? '/jobs' : '/'}>
                {filtered ? t('شوف كل الوظايف') : t('الرئيسية')}
              </Link>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
