import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getJobApplicants } from '../../../../../../lib/admin';
import { loadForAdmin } from '../../../../../../lib/admin-page';
import { appStatusLabel, dateLabel, jobStatusLabel, numberLabel } from '../../../../../../lib/labels';
import { getLangAndT } from '../../../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('متقدمين الوظيفة — وظفني'), robots: { index: false, follow: false } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminJobApplicants({ params }: { params: Promise<{ id: string; jobId: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id, jobId } = await params;
  if (!UUID.test(id) || !UUID.test(jobId)) notFound();
  const data = await loadForAdmin(`/admin/companies/${id}/jobs/${jobId}`, (tk) => getJobApplicants(jobId, tk));
  if (data && data.job.company_id !== id) notFound();

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href={`/admin/companies/${id}`} className="font-label text-label-lg text-light-primary hover:underline">
          {t('رجوع للشركة')}
        </Link>
      </p>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل المتقدمين دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <>
          <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-gutter-md">
            <h1 className="font-headline text-headline-lg text-light-on-surface">{data.job.title}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t(jobStatusLabel(data.job.status))} · {t('{n} متقدم', { n: numberLabel(data.applicants.length, loc) })}
            </p>
          </header>
          {data.applicants.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">{t('محدش قدّم على الوظيفة دي لسه.')}</p>
          ) : (
            <ul className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
              {data.applicants.map((a) => (
                <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-gutter-sm py-gutter-sm">
                  <span className="flex flex-col">
                    <strong className="font-label text-label-lg text-light-on-surface">{a.candidate_name}</strong>
                    {a.candidate_city ? (
                      <span className="font-body text-body-sm text-light-on-surface-variant">{a.candidate_city}</span>
                    ) : null}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {t(appStatusLabel(a.status))} · {dateLabel(a.submitted_at, loc)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
