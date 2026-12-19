import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CompanyContact } from '../../../company-contact';
import { getCompanyOfJob, getPublicJob, type CompanyPage } from '../../../../lib/candidate';
import { ApiError } from '../../../../lib/api';
import { daysSince, employmentLabel, numberLabel, salaryLabel, workplaceLabel } from '../../../../lib/labels';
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
  const chips = [
    page.industry,
    page.verified ? t('شركة موثّقة') : null,
    page.typical_response_days != null
      ? t('بترد غالبًا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(page.typical_response_days)), loc) })
      : null,
  ].filter(Boolean);
  return (
    <main className="stitch">
      <section className="bg-light-primary text-light-on-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
          <Link
            href={`/jobs/${encodeURIComponent(slug)}`}
            className="inline-flex items-center gap-1 min-h-[44px] self-start font-label text-label-md text-light-on-primary hover:underline"
          >
            {t('← رجوع للوظيفة')}
          </Link>
          <div className="flex items-center gap-gutter-md">
            {page.has_logo ? (
              <img
                src={`/logo/${jobId}`}
                alt=""
                width={72}
                height={72}
                className="w-[72px] h-[72px] rounded-xl object-cover bg-white shrink-0"
              />
            ) : (
              <span
                className="w-[72px] h-[72px] rounded-xl bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-headline-md shrink-0"
                aria-hidden="true"
              >
                {page.name.trim().charAt(0)}
              </span>
            )}
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg !text-white">{page.name}</h1>
              <div className="flex flex-wrap gap-gutter-xs">
                {chips.map((x, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
                  >
                    {x}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-8 grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <div className="lg:col-span-1">
          <CompanyContact contact={page.contact} t={t} />
        </div>
        <section className="lg:col-span-2 flex flex-col gap-gutter-md" aria-labelledby="open">
          <h2 id="open" className="font-headline text-headline-md text-light-on-surface">
            {t('الوظايف المفتوحة ({n})', { n: numberLabel(page.open_jobs, loc) })}
          </h2>
          <ul className="flex flex-col gap-gutter-md" aria-label={t('الوظايف المفتوحة')}>
            {page.jobs.map((j) => {
              const salary = salaryLabel(j.salary, loc);
              const days = daysSince(j.published_at);
              return (
                <li
                  key={j.id}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      <Link className="hover:text-light-primary" href={`/jobs/${encodeURIComponent(j.slug)}`}>
                        {j.title}
                      </Link>
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {[j.city, t(employmentLabel(j.employment_type)), t(workplaceLabel(j.workplace))].join(' • ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    {days !== null && days <= 2 ? (
                      <span className="px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {t('جديدة')}
                      </span>
                    ) : null}
                    {salary ? <span className="font-label text-label-lg text-light-on-surface tabular-nums">{salary}</span> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}
