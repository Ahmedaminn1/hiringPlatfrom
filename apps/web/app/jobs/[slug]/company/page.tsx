import { Fragment } from 'react';
import { OwnText } from '../../../own-text';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CompanyContact } from '../../../company-contact';
import { GenderBadge } from '../../../gender-badge';
import { Icon } from '../../../icons';
import { MIcon } from '../../../material-icons';
import { ShareCompany } from './share-company';
import { getCompanyOfJob, getPublicJob, type CompanyPage } from '../../../../lib/candidate';
import { ApiError } from '../../../../lib/api';
import { employmentLabel, numberLabel, salaryLabel, sizeBandLabel } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('صفحة الشركة — وظفني') };
}

/** The company's public page. It opens from one of its listed jobs, so the company's own id is never in the address. */
export default async function CompanyPublicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { slug } = await params;
  const tab = (await searchParams).tab === 'jobs' ? 'jobs' : 'profile';
  const base = `/jobs/${encodeURIComponent(slug)}/company`;
  let page: CompanyPage;
  let jobId: string;
  try {
    const job = await getPublicJob(slug);
    if (!job.ok) {
      if (job.problem.status === 404 || job.problem.status === 410) notFound();
      throw new ApiError('api_error', job.problem.status);
    }
    jobId = job.data.id;
    const r = await getCompanyOfJob(jobId);
    if (!r.ok) {
      if (r.problem.status === 404) notFound();
      throw new ApiError('api_error', r.problem.status);
    }
    page = r.data;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'company_page_load_failed', reason: e.message, status: e.status }));
    return (
      <main>
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمل صفحة الشركة دلوقتي. جرب تاني.')}</p>
          <Link className="button" href={`/jobs/${encodeURIComponent(slug)}/company`}>
            {t('حاول تاني')}
          </Link>
        </section>
      </main>
    );
  }
  const about = page.contact?.about?.trim() || null;
  const benefits = page.contact?.benefits ?? [];
  const city = page.contact?.city?.trim() || null;
  const size = sizeBandLabel(page.contact?.size_band, loc);
  const website = page.contact?.website?.trim() || null;
  const founded = page.contact?.founded_year ?? null;
  const foundedText =
    founded === null ? null : loc.lang === 'en' ? String(founded) : founded.toLocaleString('ar-EG', { useGrouping: false });
  const line = [page.industry, city, size].filter(Boolean);
  const facts = [
    [t('الموقع'), city],
    [t('المجال'), page.industry],
    [t('تأسست'), foundedText],
    [t('عدد العاملين'), size],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  return (
    <main className="stitch">
      <div className="max-w-6xl mx-auto px-4 sm:px-page-margin py-8 flex flex-col gap-gutter-lg">
        <Link
          href={`/jobs/${encodeURIComponent(slug)}`}
          className="inline-flex items-center gap-1 min-h-[44px] self-start font-label text-label-md text-light-primary hover:underline"
        >
          {t('→ رجوع للوظيفة')}
        </Link>
        <section className="cp-head" aria-labelledby="company-name">
          <div className="cp-band" aria-hidden="true">
            {page.has_cover ? <img src={`/cover/${jobId}`} alt="" className="cp-cover" /> : null}
          </div>
          <div className="cp-id">
            {page.has_logo ? (
              <img src={`/logo/${jobId}`} alt="" width={88} height={88} className="cp-logo" />
            ) : (
              <span className="cp-logo cp-logo-letter" aria-hidden="true">
                {page.name.trim().charAt(0).toUpperCase()}
              </span>
            )}
            <div className="cp-main">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 id="company-name" className="font-headline text-headline-lg text-light-on-surface" dir="auto">
                  {page.name}
                </h1>
                {page.verified ? (
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {t('شركة موثقة')}
                  </span>
                ) : null}
              </div>
              {line.length > 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {line.map((x, i) => (
                    <Fragment key={i}>
                      {i > 0 ? ' • ' : null}
                      <bdi>{x}</bdi>
                    </Fragment>
                  ))}
                </p>
              ) : null}
              {website ? (
                <a className="cp-site" dir="ltr" href={website} target="_blank" rel="noopener noreferrer nofollow">
                  <Icon name="link" />
                  {website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </a>
              ) : null}
              {page.typical_response_days != null ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {t('بترد غالبا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(page.typical_response_days)), loc) })}
                </p>
              ) : null}
            </div>
            <ShareCompany title={page.name} />
          </div>
          <nav className="cp-tabs" aria-label={t('أقسام صفحة الشركة')}>
            <Link href={base} scroll={false} aria-current={tab === 'profile' ? 'page' : undefined}>
              {t('بروفايل الشركة')}
            </Link>
            <Link href={`${base}?tab=jobs`} scroll={false} aria-current={tab === 'jobs' ? 'page' : undefined}>
              {t('الوظايف')} ({numberLabel(page.open_jobs, loc)})
            </Link>
          </nav>
        </section>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
            {tab === 'profile' ? (
              <section key="profile" id="profile" className="jc cp-pane" aria-labelledby="profile-title">
                <div className="jc-title">
                  <span className="jd-ico">
                    <Icon name="building" />
                  </span>
                  <h2 id="profile-title">{t('بروفايل الشركة')}</h2>
                </div>
                {facts.length > 0 ? (
                  <dl className="cp-facts">
                    {facts.map(([k, v]) => (
                      <div key={k} dir={/[\u0600-\u06FF]/.test(v) ? 'rtl' : 'ltr'}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {about ? (
                  <OwnText text={about} className="font-body text-body-lg text-light-on-surface-variant" />
                ) : facts.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant">{t('الشركة لسه مكتبتش بيانات عن نفسها.')}</p>
                ) : null}
              </section>
            ) : (
              <section key="open" id="open" className="jc cp-pane" aria-labelledby="open-title">
                <div className="jc-title">
                  <span className="jd-ico">
                    <Icon name="briefcase" />
                  </span>
                  <h2 id="open-title">{t('الوظايف المفتوحة حاليا')}</h2>
                </div>
                {page.jobs.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش وظايف مفتوحة دلوقتي.')}</p>
                ) : (
                  <ul className="cp-jobs" aria-label={t('الوظايف المفتوحة')}>
                    {page.jobs.map((j) => {
                      const salary = salaryLabel(j.salary, loc);
                      return (
                        <li key={j.id}>
                          <Link href={`/jobs/${encodeURIComponent(j.slug)}`} className="cp-job">
                            <span className="cp-job-text">
                              <span className="cp-job-title">
                                <bdi>{j.title}</bdi>
                              </span>
                              <span className="cp-job-meta">
                                {[t(employmentLabel(j.employment_type)), j.city, salary].filter(Boolean).join(' • ')}
                              </span>
                            </span>
                            <GenderBadge code={j.gender_pref} t={t} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}
          </div>
          <aside className="flex flex-col gap-gutter-lg">
            {benefits.length > 0 ? (
              <section className="jc">
                <div className="jc-title">
                  <span className="jd-ico">
                    <MIcon name="check_circle" size={20} />
                  </span>
                  <h2>{t('مزايا العمل')}</h2>
                </div>
                <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                  {benefits.map((b, i) => (
                    <li key={i} className="flex items-center gap-2" dir="auto">
                      <MIcon name="check_circle" size={20} className="text-light-secondary shrink-0" />
                      {b}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <CompanyContact contact={page.contact} t={t} />
          </aside>
        </div>
      </div>
    </main>
  );
}
