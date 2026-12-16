import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { employmentLabel } from '../../../lib/labels';
import { listSavedJobs, type SavedJob } from '../../../lib/saved-jobs';
import { requireAccessToken } from '../../../lib/session';
import { getLangAndT } from '../../../lib/i18n/server';
import { SaveButton } from '../../save-button';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('وظايفي المحفوظة — وظفني') };
}

const SOON_MS = 3 * 24 * 60 * 60 * 1000;

export default async function SavedJobs() {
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
  const now = Date.now();
  return (
    <main>
      <h1>{t('وظايفي المحفوظة')}</h1>
      <nav className="me-nav" aria-label={t('حسابي')}>
        <Link href="/me/applications">{t('طلباتي')}</Link>
        <Link href="/me/profile">{t('ملفي')}</Link>
      </nav>
      {!items ? (
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمّل الوظايف المحفوظة دلوقتي. جرّب تاني.')}</p>
        </section>
      ) : items.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{t('لسه ما حفظتش وظايف. دوس «احفظ الوظيفة» على أي وظيفة وهتلاقيها هنا.')}</p>
          <Link className="button" href="/jobs">
            {t('شوف الوظايف')}
          </Link>
        </section>
      ) : (
        <ul className="jobs saved-list" aria-label={t('وظايفي المحفوظة')}>
          {items.map((j) => {
            const soon = j.listed && j.expires_at !== null && new Date(j.expires_at).getTime() - now < SOON_MS;
            return (
              <li key={j.id} className="job card-job">
                <h2>{j.listed ? <Link href={`/jobs/${encodeURIComponent(j.slug)}`}>{j.title}</Link> : j.title}</h2>
                <p className="company">{j.listed ? (j.company_name ?? t('شركة غير معلنة')) : ''}</p>
                <p className="facts chips">
                  <span>{j.city}</span>
                  <span>{t(employmentLabel(j.employment_type))}</span>
                  {soon ? <span className="soon">{t('بتنتهي قريب')}</span> : null}
                  {!j.listed ? <span className="ended">{t('الوظيفة خلصت')}</span> : null}
                </p>
                <SaveButton jobId={j.id} saved next={here} corner />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
