import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { employmentLabel } from '../../../lib/labels';
import { listSavedJobs, type SavedJob } from '../../../lib/saved-jobs';
import { requireAccessToken } from '../../../lib/session';
import { getLangAndT } from '../../../lib/i18n/server';
import { SaveButton } from '../../save-button';
import { getJobAlerts } from '../../../lib/job-alerts';
import { JobAlertsBox } from '../profile/job-alerts-box';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('وظايفي المحفوظة — وظفني') };
}

const SOON_MS = 3 * 24 * 60 * 60 * 1000;

export default async function SavedJobs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { t } = await getLangAndT();
  const here = '/me/saved';
  const token = await requireAccessToken(here);
  let items: SavedJob[] | null = null;
  try {
    items = unwrapForPage(await listSavedJobs(token), here).items;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'saved_jobs_load_failed', reason: e.message, status: e.status }));
  }
  const alerts = await getJobAlerts(token).catch(() => null);
  const now = Date.now();
  return (
    <main className="stitch flex-1 max-w-6xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{t('وظايفي المحفوظة')}</h1>
      <nav className="flex flex-wrap gap-gutter-xs" aria-label={t('حسابي')}>
        {[
          { href: '/me/applications', label: t('طلباتي') },
          { href: '/me/profile', label: t('ملفي') },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex items-center min-h-[44px] px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:border-light-primary"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem] gap-gutter-lg items-start">
        <div className="flex flex-col gap-gutter-md">
          {!items ? (
            <section className="rounded-lg border border-light-outline-variant p-gutter-lg" role="alert">
              <p>{t('مقدرناش نحمل الوظايف المحفوظة دلوقتي. جرب تاني.')}</p>
            </section>
          ) : items.length === 0 ? (
            <section
              className="rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col items-start gap-gutter-md"
              aria-live="polite"
            >
              <p className="text-body-md text-light-on-surface-variant">
                {t('لسه ما حفظتش وظايف. دوس «احفظ الوظيفة» على أي وظيفة وهتلاقيها هنا.')}
              </p>
              <Link className="button" href="/jobs">
                {t('شوف الوظايف')}
              </Link>
            </section>
          ) : (
            <ul className="grid grid-cols-1 gap-gutter-md" aria-label={t('وظايفي المحفوظة')}>
              {items.map((j) => {
                const soon = j.listed && j.expires_at !== null && new Date(j.expires_at).getTime() - now < SOON_MS;
                return (
                  <li
                    key={j.id}
                    className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-start justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <h2 className="font-title text-title-lg text-light-on-surface">
                        {j.listed ? (
                          <Link className="hover:text-light-primary" href={`/jobs/${encodeURIComponent(j.slug)}`}>
                            {j.title}
                          </Link>
                        ) : (
                          j.title
                        )}
                      </h2>
                      {j.listed ? (
                        <p dir="auto" className="font-body text-body-md text-light-on-surface-variant">
                          {j.company_name ?? t('شركة غير معلنة')}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap gap-gutter-xs mt-1">
                        {[j.city, t(employmentLabel(j.employment_type))].map((x) => (
                          <span
                            key={x}
                            className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md"
                          >
                            {x}
                          </span>
                        ))}
                        {soon ? (
                          <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                            {t('بتنتهي قريب')}
                          </span>
                        ) : null}
                        {!j.listed ? (
                          <span className="px-3 py-1 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-md">
                            {t('الوظيفة خلصت')}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <SaveButton jobId={j.id} saved next={here} variant="stitch" />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <aside className="flex flex-col gap-gutter-md lg:sticky lg:top-4">
          <JobAlertsBox alerts={alerts?.ok ? alerts.data : null} result={typeof sp.alerts === 'string' ? sp.alerts : undefined} />
        </aside>
      </div>
    </main>
  );
}
