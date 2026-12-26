import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactLines } from '../../../../contact-lines';
import { SiteLogo } from '../../../../site-logo';
import { DescLines } from '../../../../me/profile/desc-lines';
import { monthLabel } from '../../../../me/profile/experience-section';
import { getApplicantProfile } from '../../../../../lib/admin';
import { loadForAdmin } from '../../../../../lib/admin-page';
import { lengthLabel, monthsWorked } from '../../../../../lib/experience-length';
import { newestFirst } from '../../../../../lib/experience-order';
import { appStatusLabel, dateLabel, FACT_TYPES, JOB_SEARCH, numberLabel } from '../../../../../lib/labels';
import { LINK_SITES, linksOf } from '../../../../../lib/profile-links';
import { isProject, projectsOf } from '../../../../../lib/profile-projects';
import { textDir } from '../../../../../lib/text-dir';
import { getLangAndT } from '../../../../../lib/i18n/server';
import { HEAD, ROW } from '../../ui';
import { Chip, applicationTone } from '../../../../status-chip';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بروفايل متقدم — وظفني'), robots: { index: false, follow: false } };
}

const COLS = 'adm-c-apps';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const str = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');

export default async function ApplicantProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const loc = await getLangAndT();
  const { t, lang } = loc;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();
  const data = await loadForAdmin(`/admin/browse/applicants/${id}`, (tk) => getApplicantProfile(id, tk));
  if (!data)
    return (
      <main className="stitch adm-page">
        <p>
          <Link href="/admin/browse/applicants" className="font-label text-label-lg adm-link">
            {t('كل المتقدمين')}
          </Link>
        </p>
        <p className="error" role="alert">
          {t('مقدرناش نحمل البروفايل دلوقتي. جرب تاني.')}
        </p>
      </main>
    );

  const { candidate, facts, applications } = data;
  const of = (type: string) => facts.filter((f) => f.fact_type === type);
  const jobs = of('experience')
    .map(({ id: key, value: v }) => ({
      key,
      title: str(v.title),
      company: str(v.company),
      from: str(v.from),
      to: str(v.to),
      description: str(v.description),
    }))
    .sort(newestFirst);
  const skills = of('skill');
  const education = of('education').sort((a, b) => str(b.value.year).localeCompare(str(a.value.year)));
  const links = linksOf(facts);
  const projects = projectsOf(facts);
  const rest = facts.filter(
    (f) => !['experience', 'education', 'skill'].includes(f.fact_type) && !links.some((l) => l.id === f.id) && !isProject(f),
  );
  const yearLabel = (y: string) =>
    /^\d{4}$/.test(y) ? new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { useGrouping: false }).format(Number(y)) : y;
  const worked = lengthLabel(monthsWorked(jobs), loc);
  const shortlisted = applications.filter((a) => applicationTone(a.status) === 'good').length;
  // The job whose list the admin came from, so the way back leads there.
  const cameFrom = applications.find((a) => a.job_id === sp.job);

  return (
    <main className="stitch adm-page ap">
      <p>
        <Link
          href={
            cameFrom
              ? `/admin/companies/${cameFrom.company_id}/jobs/${cameFrom.job_id}${sp.from === 'jobs' ? '?from=jobs' : ''}`
              : '/admin/browse/applicants'
          }
          className="font-label text-label-lg adm-link"
        >
          {cameFrom ? t('رجوع لمتقدمين {job}', { job: cameFrom.job_title }) : t('كل المتقدمين')}
        </Link>
      </p>

      <header className="ap-head area-band">
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          <bdi>{candidate.full_name}</bdi>
        </h1>
        {jobs[0]?.title ? (
          <p className="ap-role">
            <bdi>{jobs[0].title}</bdi>
            {jobs[0].company ? (
              <>
                {' — '}
                <bdi>{jobs[0].company}</bdi>
              </>
            ) : null}
          </p>
        ) : null}
        <p className="ap-meta">
          {candidate.city ? <bdi>{candidate.city}</bdi> : null}
          {worked ? <span>{t('خبرة {length}', { length: worked })}</span> : null}
          {candidate.job_search_status && JOB_SEARCH[candidate.job_search_status] ? (
            <Chip tone={candidate.job_search_status === 'immediate' ? 'good' : 'neutral'}>
              {t(JOB_SEARCH[candidate.job_search_status] as string)}
            </Chip>
          ) : null}
        </p>
      </header>

      <div className="ap-grid">
        <div className="ap-main">
          <section aria-labelledby="work-h">
            <h2 id="work-h">{t('الخبرات')}</h2>
            {jobs.length === 0 ? (
              <p className="ap-none">{t('ما كتبش خبرات في ملفه لسه.')}</p>
            ) : (
              <ol className="ap-work">
                {jobs.map((j) => (
                  <li key={j.key}>
                    <p className="ap-when">
                      {j.from ? (
                        <span>
                          {monthLabel(j.from, lang)} — {j.to ? monthLabel(j.to, lang) : t('لحد دلوقتي')}
                        </span>
                      ) : null}
                      <small>{lengthLabel(monthsWorked([j]), loc)}</small>
                    </p>
                    <div className="own-entry" dir={textDir(j.description || j.title || j.company)}>
                      <h3>{j.title || j.company}</h3>
                      {j.title && j.company ? <p className="ap-company">{j.company}</p> : null}
                      {j.description ? <DescLines text={j.description} className="ap-desc" /> : null}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {projects.length > 0 ? (
            <section aria-labelledby="projects-h">
              <h2 id="projects-h">{t('المشاريع')}</h2>
              <ul className="ap-lines">
                {projects.map((p) => (
                  <li key={p.id} className="own-entry" dir={textDir(p.description || p.name)}>
                    <h3>{p.name}</h3>
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" dir="ltr" className="adm-link">
                        {p.text}
                      </a>
                    ) : null}
                    {p.description ? <DescLines text={p.description} className="ap-desc" /> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="apps-h">
            <h2 id="apps-h">{t('الوظايف اللي قدم عليها')}</h2>
            <p className="ap-count">
              {t('قدم على {n}، ووصل للقايمة المختصرة أو أبعد في {m}.', {
                n: numberLabel(applications.length, loc),
                m: numberLabel(shortlisted, loc),
              })}
            </p>
            <div>
              <div className={`${HEAD} ${COLS}`} aria-hidden="true">
                <span>{t('الوظيفة')}</span>
                <span>{t('الحالة')}</span>
                <span>{t('تاريخ التقديم')}</span>
              </div>
              <ul>
                {applications.map((a) => (
                  <li key={a.id} className={`${ROW} ${COLS}`}>
                    <span className="adm-stack">
                      <Link
                        dir="auto"
                        href={`/admin/companies/${a.company_id}/jobs/${a.job_id}`}
                        className="font-label text-label-lg adm-link"
                      >
                        {a.job_title}
                      </Link>
                      <Link href={`/admin/companies/${a.company_id}`}>
                        <span dir="auto" className="ap-company">
                          {a.company_name}
                        </span>
                      </Link>
                    </span>
                    <span>
                      <Chip tone={applicationTone(a.status)}>{t(appStatusLabel(a.status))}</Chip>
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">{dateLabel(a.submitted_at, loc)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <aside className="ap-side" aria-label={t('بيانات المتقدم')}>
          {data.contact ? (
            <section aria-labelledby="contact-h" className="ap-reach">
              <h2 id="contact-h">{t('بيانات التواصل')}</h2>
              <ContactLines contact={data.contact} t={t} />
            </section>
          ) : null}
          {skills.length > 0 ? (
            <section aria-labelledby="skills-h">
              <h2 id="skills-h">{t('المهارات')}</h2>
              <ul className="ap-skills">
                {skills.map((f) => (
                  <li key={f.id} dir="auto">
                    {str(f.value.name) || Object.values(f.value).map(str).filter(Boolean).join(' — ')}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {education.length > 0 ? (
            <section aria-labelledby="edu-h">
              <h2 id="edu-h">{t('التعليم')}</h2>
              <ul className="ap-lines">
                {education.map((f) => (
                  <li key={f.id}>
                    <h3 dir="auto">{str(f.value.degree) || str(f.value.school)}</h3>
                    <p className="ap-company ap-school">
                      {str(f.value.degree) && str(f.value.school) ? <bdi>{str(f.value.school)}</bdi> : null}
                      {str(f.value.year) ? <span>{yearLabel(str(f.value.year))}</span> : null}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {links.length > 0 ? (
            <section aria-labelledby="links-h">
              <h2 id="links-h">{t('اللينكات')}</h2>
              <ul className="ap-links">
                {links.map((l) => (
                  <li key={l.id}>
                    <SiteLogo url={l.url} size={18} />
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      dir="ltr"
                      className="adm-link"
                      title={t(LINK_SITES[l.site] as string)}
                    >
                      {l.text}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {rest.length > 0 ? (
            <section aria-labelledby="rest-h">
              <h2 id="rest-h">{t('معلومات تانية')}</h2>
              <ul className="ap-lines">
                {rest.map((f) => (
                  <li key={f.id}>
                    <p className="ap-company">{t(FACT_TYPES[f.fact_type] ?? f.fact_type)}</p>
                    <h3 dir="auto">{Object.values(f.value).map(str).filter(Boolean).join(' — ')}</h3>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
