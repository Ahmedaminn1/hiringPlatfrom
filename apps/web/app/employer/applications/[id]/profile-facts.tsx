import { SiteLogo } from '../../../site-logo';
import { DescLines } from '../../../me/profile/desc-lines';
import { monthLabel } from '../../../me/profile/experience-section';
import { textDir } from '../../../../lib/text-dir';
import { getLangAndT } from '../../../../lib/i18n/server';
import { newestFirst } from '../../../../lib/experience-order';
import { FACT_TYPES } from '../../../../lib/labels';
import { isProject, projectsOf } from '../../../../lib/profile-projects';
import { LINK_SITES, linksOf } from '../../../../lib/profile-links';

type FactRow = { id: string; fact_type: string; value: Record<string, unknown> };

const str = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
const joined = (v: Record<string, unknown>) => Object.values(v).map(str).filter(Boolean).join(' — ');

/** What the applicant wrote in their own profile: experience, education, skills and the rest, as the company needs to read them. */
export async function ProfileFacts({ facts }: { facts: FactRow[] }) {
  const { t, lang } = await getLangAndT();
  const of = (type: string) => facts.filter((f) => f.fact_type === type);
  const dates = (f: FactRow) => ({ from: str(f.value.from), to: str(f.value.to) });
  const experience = of('experience').sort((a, b) => newestFirst(dates(a), dates(b)));
  const education = of('education');
  const skills = of('skill');
  const links = linksOf(facts);
  const projects = projectsOf(facts);
  const rest = facts.filter(
    (f) => !['experience', 'education', 'skill'].includes(f.fact_type) && !links.some((l) => l.id === f.id) && !isProject(f),
  );
  if (facts.length === 0)
    return <p className="font-body text-body-md text-light-on-surface-variant">{t('المتقدم لسه ما كتبش حاجة في ملفه.')}</p>;
  const card = 'rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs';
  const h = 'font-title text-title-md text-light-on-surface m-0';
  return (
    <>
      {experience.length > 0 ? (
        <article className={card}>
          <h3 className={h}>{t('الخبرات')}</h3>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {experience.map((f) => {
              const v = f.value;
              const period = `${monthLabel(str(v.from), lang)} — ${str(v.to) ? monthLabel(str(v.to), lang) : t('لحد دلوقتي')}`;
              return (
                <li
                  key={f.id}
                  className="own-entry py-3 first:pt-0 last:pb-0 flex flex-col gap-1"
                  dir={textDir(str(v.description) || str(v.title))}
                >
                  <p className="font-title text-title-md text-light-on-surface">
                    {str(v.title)}
                    {str(v.company) ? ` — ${str(v.company)}` : ''}
                  </p>
                  {str(v.from) ? (
                    <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      <bdi>{period}</bdi>
                    </p>
                  ) : null}
                  {str(v.description) ? (
                    <DescLines text={str(v.description)} className="font-body text-body-md text-light-on-surface-variant" />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </article>
      ) : null}
      {skills.length > 0 ? (
        <article className={card}>
          <h3 className={h}>{t('المهارات')}</h3>
          <ul className="flex flex-wrap gap-gutter-xs">
            {skills.map((f) => (
              <li
                key={f.id}
                className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface-variant"
              >
                {str(f.value.name) || joined(f.value)}
              </li>
            ))}
          </ul>
        </article>
      ) : null}
      {education.length > 0 ? (
        <article className={card}>
          <h3 className={h}>{t('التعليم')}</h3>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {education.map((f) => (
              <li key={f.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-gutter-md">
                <p className="font-body text-body-md text-light-on-surface">
                  {str(f.value.degree)}
                  {str(f.value.school) ? ` — ${str(f.value.school)}` : ''}
                </p>
                {str(f.value.year) ? (
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">{str(f.value.year)}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </article>
      ) : null}
      {projects.length > 0 ? (
        <article className={card}>
          <h3 className={h}>{t('المشاريع')}</h3>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {projects.map((p) => (
              <li key={p.id} className="own-entry py-3 first:pt-0 last:pb-0 flex flex-col gap-1" dir={textDir(p.description || p.name)}>
                <p className="font-title text-title-md text-light-on-surface">{p.name}</p>
                {p.url ? (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    dir="ltr"
                    className="font-body text-body-md text-light-primary hover:underline self-start"
                  >
                    {p.text}
                  </a>
                ) : null}
                {p.description ? <DescLines text={p.description} className="font-body text-body-md text-light-on-surface-variant" /> : null}
              </li>
            ))}
          </ul>
        </article>
      ) : null}
      {links.length > 0 ? (
        <article className={card}>
          <h3 className={h}>{t('اللينكات')}</h3>
          <ul className="flex flex-col gap-gutter-xs">
            {links.map((l) => (
              <li key={l.id} className="flex items-center gap-2 font-body text-body-md text-light-on-surface">
                <SiteLogo url={l.url} size={18} />
                <span className="text-light-on-surface-variant">{t(LINK_SITES[l.site] as string)}: </span>
                <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" dir="ltr" className="text-light-primary hover:underline">
                  {l.text}
                </a>
              </li>
            ))}
          </ul>
        </article>
      ) : null}
      {rest.length > 0 ? (
        <article className={card}>
          <h3 className={h}>{t('معلومات تانية')}</h3>
          <ul className="flex flex-col gap-gutter-xs">
            {rest.map((f) => (
              <li key={f.id} className="font-body text-body-md text-light-on-surface">
                <span className="text-light-on-surface-variant">{t(FACT_TYPES[f.fact_type] ?? f.fact_type)}: </span>
                {joined(f.value)}
              </li>
            ))}
          </ul>
        </article>
      ) : null}
    </>
  );
}
