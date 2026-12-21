import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CompanyContact } from '../../../company-contact';
import { MIcon } from '../../../material-icons';
import { getCompanyOfJob, getPublicJob, type CompanyPage } from '../../../../lib/candidate';
import { ApiError } from '../../../../lib/api';
import { employmentLabel, genderLabel, numberLabel, salaryLabel } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';

/** The company's public page. It opens from one of its listed jobs, so the company's own id is never in the address. */
export default async function CompanyPublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { slug } = await params;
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
          <p>{t('مقدرناش نحمّل صفحة الشركة دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href={`/jobs/${encodeURIComponent(slug)}/company`}>
            {t('حاول تاني')}
          </Link>
        </section>
      </main>
    );
  }
  const about = page.contact?.about?.trim() || null;
  const benefits = page.contact?.benefits ?? [];
  const tagline = [page.industry, page.contact?.city, page.contact?.size_band].filter(Boolean).join(' • ');
  return (
    <main className="stitch">
      <section className="bg-light-primary text-light-on-primary">
        <div className="max-w-6xl mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
          <Link
            href={`/jobs/${encodeURIComponent(slug)}`}
            className="inline-flex items-center gap-1 min-h-[44px] self-start font-label text-label-md text-light-on-primary hover:underline"
          >
            {t('← رجوع للوظيفة')}
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              {page.has_logo ? (
                <img src={`/logo/${jobId}`} alt="" width={64} height={64} className="w-16 h-16 rounded-xl object-cover bg-white shrink-0" />
              ) : (
                <span
                  className="w-16 h-16 rounded-xl bg-light-surface-container-lowest text-light-primary flex items-center justify-center font-headline text-headline-md shrink-0"
                  aria-hidden="true"
                >
                  {page.name.trim().slice(0, 2).toUpperCase()}
                </span>
              )}
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h1 className="font-headline text-headline-lg !text-white">{page.name}</h1>
                  {page.verified ? (
                    <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      {t('شركة موثّقة')}
                    </span>
                  ) : null}
                </div>
                {tagline ? <p className="font-body text-body-md text-light-on-primary-container">{tagline}</p> : null}
                {page.typical_response_days != null ? (
                  <p className="font-body text-body-md text-light-on-primary-container">
                    {t('بترد غالبًا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(page.typical_response_days)), loc) })}
                  </p>
                ) : null}
              </div>
            </div>
            <a
              href="#open"
              className="px-5 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary font-label text-label-lg self-start sm:self-auto"
            >
              {t('{n} وظايف مفتوحة', { n: numberLabel(page.open_jobs, loc) })}
            </a>
          </div>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-4 sm:px-page-margin py-10 grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
          {about ? (
            <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">{t('عن الشركة')}</h2>
              <p className="font-body text-body-lg text-light-on-surface-variant whitespace-pre-line">{about}</p>
            </article>
          ) : null}
          <section className="flex flex-col gap-gutter-md" aria-labelledby="open">
            <h2 id="open" className="font-headline text-headline-md text-light-on-surface">
              {t('الوظايف المفتوحة حالياً')}
            </h2>
            {page.jobs.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش وظايف مفتوحة دلوقتي.')}</p>
            ) : (
              <ul className="flex flex-col gap-gutter-md" aria-label={t('الوظايف المفتوحة')}>
                {page.jobs.map((j) => {
                  const salary = salaryLabel(j.salary, loc);
                  return (
                    <li key={j.id}>
                      <Link
                        href={`/jobs/${encodeURIComponent(j.slug)}`}
                        className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-md hover:border-light-primary"
                      >
                        <div className="flex flex-col gap-gutter-xs">
                          <h3 className="font-title text-title-lg text-light-on-surface">{j.title}</h3>
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            {[
                              t(employmentLabel(j.employment_type)),
                              j.city,
                              salary,
                              genderLabel(j.gender_pref) ? t(genderLabel(j.gender_pref) ?? '') : null,
                            ]
                              .filter(Boolean)
                              .join(' • ')}
                          </p>
                        </div>
                        <span className="font-label text-label-lg text-light-primary shrink-0">{t('التفاصيل ←')}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
        <aside className="flex flex-col gap-gutter-lg">
          {benefits.length > 0 ? (
            <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-lg text-light-on-surface">{t('مزايا العمل')}</h2>
              <ul className="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                {benefits.map((b, i) => (
                  <li key={i} className="flex items-center gap-2">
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
    </main>
  );
}
