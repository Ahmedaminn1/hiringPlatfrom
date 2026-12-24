import { newestFirst } from '../../../lib/experience-order';
import { LinkedInSoon } from './linkedin-soon';
import { DescLines } from '../profile/desc-lines';
import { textDir } from '../../../lib/text-dir';
import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { JOB_SEARCH } from '../../../lib/labels';
import { unwrapForPage } from '../../../lib/candidate';
import { getMyPhoto } from '../../../lib/photo';
import { getProfile, type Fact } from '../../../lib/profile';
import { projectsOf } from '../../../lib/profile-projects';
import { linksOf } from '../../../lib/profile-links';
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
export default async function MyCv({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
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
          {t('مقدرناش نحمل ملفك دلوقتي. جرب تاني.')}
        </p>
      </main>
    );
  }
  const photo = await getMyPhoto(token).then(
    (r) => (r.ok && r.data.has_photo ? r.data : null),
    () => null,
  );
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
    .sort(newestFirst);
  const of = (type: string) => profile.facts.filter((f) => f.fact_type === type && usable(f));
  const education = of('education').sort((a, b) => (str(b.value, 'year') > str(a.value, 'year') ? 1 : -1));
  const skills = of('skill');
  const languages = of('language');
  const certificates = of('certificate');
  const links = linksOf(profile.facts.filter(usable));
  const projects = projectsOf(profile.facts.filter(usable));
  const place = [profile.area, profile.city].filter(Boolean).join('، ');
  const headline = experiences[0]?.title ?? '';
  const imported = Number(Array.isArray(sp.imported) ? sp.imported[0] : sp.imported);
  const initial = profile.full_name.trim().charAt(0).toUpperCase();
  const LEVEL: Record<string, string> = { '1': 'مبتدئ', '2': 'كويس', '3': 'محترف' };
  const level = (f: Fact) => (typeof f.value.level === 'number' ? (LEVEL[String(f.value.level)] ?? '') : '');
  const nameOf = (f: Fact) => str(f.value, 'name') || str(f.value, 'title') || '';
  return (
    <main className="stitch flex-1 max-w-5xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <div className="cv-actions">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الـ CV بتاعي')}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('بنعمله من بيانات ملفك وصورتك. غير في الملف وهو يتحدث لوحده.')}
        </p>
        {imported > 0 ? (
          <p className="notice" role="status">
            {t('ضفنا {n} من لينكدإن لملفك.', { n: imported })}
          </p>
        ) : null}
        <div className="cv-buttons">
          <PrintButton />
          <LinkedInSoon label={t('استورد من لينكدإن')} />
          <Link className="button secondary" href="/me/profile/edit?tab=experience">
            {t('ضيف خبرة')}
          </Link>
        </div>
      </div>
      <article className="cv-doc" aria-label={t('الـ CV بتاعي')}>
        <aside className="cv-side">
          {photo ? (
            <img className="cv-photo" src="/me/photo/file" alt="" width={160} height={160} />
          ) : (
            <span className="cv-photo cv-initial" aria-hidden="true">
              {initial}
            </span>
          )}
          <section>
            <h3>{t('التواصل')}</h3>
            <ul className="cv-contact">
              <li>
                <bdi dir="ltr">{profile.phone_e164}</bdi>
              </li>
              {profile.email ? (
                <li>
                  <bdi dir="ltr">{profile.email}</bdi>
                </li>
              ) : null}
              {place ? <li>{place}</li> : null}
            </ul>
          </section>
          {links.length > 0 ? (
            <section>
              <h3>{t('اللينكات')}</h3>
              <ul className="cv-links">
                {links.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} dir="ltr">
                      {l.text}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {skills.length > 0 ? (
            <section>
              <h3>{t('المهارات')}</h3>
              <ul className="cv-skills">
                {skills.map((f) => (
                  <li key={f.id}>
                    <span>{nameOf(f)}</span>
                    {level(f) ? <small>{t(level(f))}</small> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {languages.length > 0 ? (
            <section>
              <h3>{t('اللغات')}</h3>
              <ul className="cv-skills">
                {languages.map((f) => (
                  <li key={f.id}>
                    <span>{nameOf(f)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
        <div className="cv-main">
          <header>
            <h2>
              <bdi>{profile.full_name}</bdi>
            </h2>
            {headline ? <p className="cv-headline">{headline}</p> : null}
            {profile.job_search_status && JOB_SEARCH[profile.job_search_status] ? (
              <p className="cv-status">{t(JOB_SEARCH[profile.job_search_status] as string)}</p>
            ) : null}
          </header>
          <section>
            <h3>{t('الخبرات العملية')}</h3>
            {experiences.length === 0 ? (
              <p className="cv-empty">{t('لسه مضفتش خبرات.')}</p>
            ) : (
              <ol className="cv-timeline">
                {experiences.map((e) => (
                  <li key={e.id} dir={textDir(e.description || e.title)}>
                    <p className="cv-role">
                      <strong>{e.title}</strong>
                      <span>{e.company}</span>
                    </p>
                    <p className="cv-dates">
                      <bdi>
                        {monthLabel(e.from, lang)} — {e.to ? monthLabel(e.to, lang) : t('لحد دلوقتي')}
                      </bdi>
                    </p>
                    {e.description ? <DescLines text={e.description} className="cv-text" /> : null}
                  </li>
                ))}
              </ol>
            )}
          </section>
          {projects.length > 0 ? (
            <section>
              <h3>{t('المشاريع')}</h3>
              <ol className="cv-timeline">
                {projects.map((p) => (
                  <li key={p.id} dir={textDir(p.description || p.name)}>
                    <p className="cv-role">
                      <strong>{p.name}</strong>
                      {p.text ? <span dir="ltr">{p.text}</span> : null}
                    </p>
                    {p.description ? <DescLines text={p.description} className="cv-text" /> : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          {education.length > 0 ? (
            <section>
              <h3>{t('التعليم')}</h3>
              <ol className="cv-timeline">
                {education.map((f) => (
                  <li key={f.id} dir={textDir(str(f.value, 'degree'), str(f.value, 'school'))}>
                    <p className="cv-role">
                      <strong>{str(f.value, 'degree')}</strong>
                      <span>{str(f.value, 'school')}</span>
                    </p>
                    <p className="cv-dates">{str(f.value, 'year')}</p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
          {certificates.length > 0 ? (
            <section>
              <h3>{t('الشهادات')}</h3>
              <ul className="cv-plain">
                {certificates.map((f) => (
                  <li key={f.id}>{nameOf(f)}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </article>
    </main>
  );
}
