import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { JOB_SEARCH, FACT_TYPES } from '../../../lib/labels';
import { unwrapForPage } from '../../../lib/candidate';
import { getProfile, type Fact } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { getLangAndT } from '../../../lib/i18n/server';
import { PrintButton } from './print-button';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الـ CV بتاعي — وظفني') };
}

const str = (v: Record<string, unknown>, k: string) => (typeof v[k] === 'string' ? (v[k] as string) : '');
const monthLabel = (m: string, lang: string) => {
  const d = new Date(`${m}-01T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? m
    : new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
};
const usable = (f: Fact) => ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status);

/** A CV built from the profile: the same facts, laid out for paper. Nothing is stored; the browser prints it to PDF. */
export default async function MyCv() {
  const { t, lang } = await getLangAndT();
  const token = await requireAccessToken('/me/cv');
  const profile = await (async () => {
    try {
      return unwrapForPage(await getProfile(token), '/me/cv');
    } catch (e) {
      if (!(e instanceof ApiError)) throw e;
      return null;
    }
  })();
  if (!profile) {
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <p className="error" role="alert">
          {t('مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.')}
        </p>
      </main>
    );
  }
  const experiences = profile.facts
    .filter((f) => f.fact_type === 'experience' && usable(f))
    .map((f) => ({
      id: f.id,
      title: str(f.value, 'title'),
      company: str(f.value, 'company'),
      from: str(f.value, 'from'),
      to: str(f.value, 'to') || null,
      description: str(f.value, 'description'),
    }))
    .sort((a, b) => (b.from > a.from ? 1 : b.from < a.from ? -1 : 0));
  const others = profile.facts.filter((f) => f.fact_type !== 'experience' && usable(f));
  const place = [profile.area, profile.city].filter(Boolean).join('، ');
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <div className="cv-actions">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الـ CV بتاعي')}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">{t('بنعمله من بيانات ملفك. غيّر في الملف وهو يتحدّث لوحده.')}</p>
        <PrintButton /> <Link href="/me/profile#experience">{t('ضيف خبرة')}</Link>
      </div>
      <article className="cv-sheet" aria-label={t('الـ CV بتاعي')}>
        <header>
          <h2 className="font-title text-title-lg text-light-on-surface">{profile.full_name}</h2>
          <p>
            {place ? <span>{place}</span> : null}
            <span dir="ltr">{profile.phone_e164}</span>
            {profile.email ? <span dir="ltr">{profile.email}</span> : null}
          </p>
          {profile.job_search_status && JOB_SEARCH[profile.job_search_status] ? (
            <p className="cv-status">{t(JOB_SEARCH[profile.job_search_status] as string)}</p>
          ) : null}
        </header>
        <section>
          <h3 className="font-title text-title-md text-light-on-surface">{t('الخبرات العملية')}</h3>
          {experiences.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">{t('لسه مضفتش خبرات.')}</p>
          ) : (
            <ol>
              {experiences.map((e) => (
                <li key={e.id}>
                  <p className="cv-role">
                    <strong>{e.title}</strong> — {e.company}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {monthLabel(e.from, lang)} — {e.to ? monthLabel(e.to, lang) : t('لحد دلوقتي')}
                  </p>
                  {e.description ? <p>{e.description}</p> : null}
                </li>
              ))}
            </ol>
          )}
        </section>
        {others.length > 0 ? (
          <section>
            <h3 className="font-title text-title-md text-light-on-surface">{t('معلومات إضافية')}</h3>
            <ul>
              {others.map((f) => (
                <li key={f.id}>
                  <strong>{t(FACT_TYPES[f.fact_type] ?? f.fact_type)}:</strong> {str(f.value, 'name') || str(f.value, 'title') || ''}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </main>
  );
}
