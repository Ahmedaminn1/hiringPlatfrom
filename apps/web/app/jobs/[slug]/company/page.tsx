import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CompanyAvatar } from '../../../company-avatar';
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
  return (
    <main className="job-page">
      <p className="crumb">
        <Link href={`/jobs/${encodeURIComponent(slug)}`}>{t('← رجوع للوظيفة')}</Link>
      </p>
      <section className="panel">
        <div className="job-head">
          <CompanyAvatar jobId={jobId} name={page.name} hasLogo={page.has_logo} />
          <div>
            <h1>{page.name}</h1>
            <p className="facts chips">
              {[
                page.industry,
                page.verified ? t('شركة موثّقة') : null,
                page.typical_response_days != null
                  ? t('بترد غالبًا خلال {n} يوم', { n: numberLabel(Math.max(1, Math.round(page.typical_response_days)), loc) })
                  : null,
              ]
                .filter(Boolean)
                .map((x, i) => (
                  <span key={i}>{x}</span>
                ))}
            </p>
          </div>
        </div>
      </section>
      <CompanyContact contact={page.contact} t={t} />
      <section className="panel" aria-labelledby="open">
        <h2 id="open">{t('الوظايف المفتوحة ({n})', { n: numberLabel(page.open_jobs, loc) })}</h2>
        <ul className="jobs" aria-label={t('الوظايف المفتوحة')}>
          {page.jobs.map((j) => {
            const salary = salaryLabel(j.salary, loc);
            const days = daysSince(j.published_at);
            return (
              <li key={j.id} className="job card-job">
                <h3>
                  <Link href={`/jobs/${encodeURIComponent(j.slug)}`}>{j.title}</Link>
                </h3>
                <p className="facts chips">
                  {[j.city, t(employmentLabel(j.employment_type)), t(workplaceLabel(j.workplace))].map((x, i) => (
                    <span key={i}>{x}</span>
                  ))}
                </p>
                {salary ? <p className="salary">{salary}</p> : null}
                {days !== null && days <= 2 ? <span className="badge-new">{t('جديدة')}</span> : null}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
