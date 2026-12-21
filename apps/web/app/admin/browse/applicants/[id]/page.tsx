import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApplicantProfile } from '../../../../../lib/admin';
import { loadForAdmin } from '../../../../../lib/admin-page';
import { appStatusLabel, dateLabel, JOB_SEARCH, numberLabel } from '../../../../../lib/labels';
import { getLangAndT } from '../../../../../lib/i18n/server';
import { ProfileFacts } from '../../../../employer/applications/[id]/profile-facts';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بروفايل متقدم — وظفني'), robots: { index: false, follow: false } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ApplicantProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const data = await loadForAdmin(`/admin/browse/applicants/${id}`, (tk) => getApplicantProfile(id, tk));
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href="/admin/browse/applicants" className="font-label text-label-lg text-light-primary hover:underline">
          {t('كل المتقدمين')}
        </Link>
      </p>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل البروفايل دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <>
          <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-gutter-md">
            <h1 className="font-headline text-headline-lg text-light-on-surface">{data.candidate.full_name}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {[data.candidate.city, data.candidate.job_search_status ? t(JOB_SEARCH[data.candidate.job_search_status] ?? '') : '']
                .filter(Boolean)
                .join(' · ')}
            </p>
          </header>

          <section aria-labelledby="apps-h" className="flex flex-col gap-gutter-sm">
            <h2 id="apps-h" className="font-title text-title-lg text-light-on-surface">
              {t('قدّم على {n} وظيفة', { n: numberLabel(data.applications.length, loc) })}
            </h2>
            <ul className="divide-y divide-light-outline-variant border-y border-light-outline-variant">
              {data.applications.map((a) => (
                <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-gutter-sm py-gutter-sm">
                  <span className="flex flex-col">
                    <strong className="font-label text-label-lg text-light-on-surface">{a.job_title}</strong>
                    <Link
                      href={`/admin/companies/${a.company_id}/jobs/${a.job_id}`}
                      className="font-body text-body-sm text-light-primary hover:underline"
                    >
                      {a.company_name}
                    </Link>
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {t(appStatusLabel(a.status))} · {dateLabel(a.submitted_at, loc)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="profile-h" className="flex flex-col gap-gutter-sm">
            <h2 id="profile-h" className="font-title text-title-lg text-light-on-surface">
              {t('البروفايل')}
            </h2>
            <ProfileFacts facts={data.facts} />
          </section>
        </>
      )}
    </main>
  );
}
