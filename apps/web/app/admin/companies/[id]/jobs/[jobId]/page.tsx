import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getJobApplicants } from '../../../../../../lib/admin';
import { loadForAdmin } from '../../../../../../lib/admin-page';
import { appStatusLabel, dateLabel, jobStatusLabel, numberLabel } from '../../../../../../lib/labels';
import { getLangAndT } from '../../../../../../lib/i18n/server';
import { Icon } from '../../../../../icons';
import { Figures, HEAD, ROW } from '../../../../browse/ui';
import { Chip, applicationTone, jobTone } from '../../../../../status-chip';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('متقدمين الوظيفة — وظفني'), robots: { index: false, follow: false } };
}

const COLS = 'adm-c-applied';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminJobApplicants({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; jobId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  const [{ id, jobId }, sp] = await Promise.all([params, searchParams]);
  if (!UUID.test(id) || !UUID.test(jobId)) notFound();
  const data = await loadForAdmin(`/admin/companies/${id}/jobs/${jobId}`, (tk) => getJobApplicants(jobId, tk));
  if (data && data.job.company_id !== id) notFound();
  // Opened from the list of all jobs: the way back leads there, from here and from a profile opened from here.
  const fromJobs = sp.from === 'jobs';
  const profile = (candidate: string) => `/admin/browse/applicants/${candidate}?job=${jobId}${fromJobs ? '&from=jobs' : ''}`;

  return (
    <main data-tone="plum" className="stitch adm-page">
      <p>
        <Link href={fromJobs ? '/admin/browse/jobs' : `/admin/companies/${id}`} className="font-label text-label-lg adm-link">
          {fromJobs ? t('كل الوظايف') : t('رجوع للشركة')}
        </Link>
      </p>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل المتقدمين دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <header className="adm-stack area-band" style={{ gap: '1rem' }}>
            <div className="adm-stack">
              <h1 className="font-headline text-headline-lg text-light-on-surface">{data.job.title}</h1>
              <span>
                <Chip tone={jobTone(data.job.status)}>{t(jobStatusLabel(data.job.status))}</Chip>
              </span>
            </div>
            <Figures items={[{ label: t('المتقدمين'), value: numberLabel(data.applicants.length, loc) }]} />
          </header>
          {data.applicants.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">{t('محدش قدم على الوظيفة دي لسه.')}</p>
          ) : (
            <div>
              <div className={`${HEAD} ${COLS}`} aria-hidden="true">
                <span>{t('الاسم')}</span>
                <span>{t('الحالة')}</span>
                <span>{t('تاريخ التقديم')}</span>
                <span />
              </div>
              <ul>
                {data.applicants.map((a) => (
                  <li key={a.id} className={`${ROW} ${COLS}`}>
                    <span className="adm-stack">
                      {a.candidate_id ? (
                        <Link href={profile(a.candidate_id)} className="font-title text-title-md adm-link">
                          <bdi>{a.candidate_name}</bdi>
                        </Link>
                      ) : (
                        <strong dir="auto" className="font-label text-label-lg text-light-on-surface">
                          {a.candidate_name}
                        </strong>
                      )}
                      {a.candidate_city ? (
                        <span className="font-body text-body-sm text-light-on-surface-variant">{a.candidate_city}</span>
                      ) : null}
                    </span>
                    <span>
                      <Chip tone={applicationTone(a.status)}>{t(appStatusLabel(a.status))}</Chip>
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">{dateLabel(a.submitted_at, loc)}</span>
                    {a.candidate_id ? (
                      <Link
                        href={profile(a.candidate_id)}
                        className="adm-eye"
                        aria-label={t('افتح بروفايل {name}', { name: a.candidate_name })}
                        title={t('افتح البروفايل')}
                      >
                        <Icon name="eye" />
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </main>
  );
}
