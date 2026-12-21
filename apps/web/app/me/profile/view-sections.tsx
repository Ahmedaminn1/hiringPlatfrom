import Link from 'next/link';
import type { Fact } from '../../../lib/profile';
import { getLangAndT } from '../../../lib/i18n/server';
import { monthLabel, read } from './experience-section';
import { projectsOf } from '../../../lib/profile-projects';
import { LINK_SITES, linksOf } from '../../../lib/profile-links';
import { DescLines } from './desc-lines';
import { degreesOf, levelOf, skillsOf } from './skills-education';

const EDIT = '/me/profile/edit';
const val = (f: Fact, k: string) => (typeof f.value[k] === 'string' ? (f.value[k] as string) : '');

function Head({ id, title, tab, add }: { id: string; title: string; tab: string; add: string }) {
  return (
    <div className="section-head">
      <h2 id={id}>{title}</h2>
      <Link href={`${EDIT}?tab=${tab}`}>{add}</Link>
    </div>
  );
}

/** The profile as others read it: skills, work experience and education, each with a link to edit it. Nothing to type here. */
export async function ProfileSections({ facts }: { facts: Fact[] }) {
  const { t, lang } = await getLangAndT();
  const skills = skillsOf(facts);
  const degrees = degreesOf(facts);
  const links = linksOf(facts);
  const projects = projectsOf(facts);
  const experiences = facts
    .filter((f) => f.fact_type === 'experience' && ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status))
    .map(read)
    .sort((a, b) => (b.from > a.from ? 1 : b.from < a.from ? -1 : 0));
  return (
    <>
      <section className="panel" aria-labelledby="v-skills">
        <Head id="v-skills" title={t('المهارات')} tab="skills" add={t('ضيف أو عدّل')} />
        {skills.length === 0 ? (
          <p className="hint">{t('لسه مضفتش مهارات.')}</p>
        ) : (
          <ul className="chips">
            {skills.map((f) => (
              <li key={f.id}>
                <span>
                  {val(f, 'name')}
                  {levelOf(f) ? ` · ${t(levelOf(f))}` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="panel" id="experience" aria-labelledby="v-exp">
        <Head id="v-exp" title={t('الخبرات العملية')} tab="experience" add={t('ضيف أو عدّل')} />
        {experiences.length === 0 ? (
          <p className="hint">{t('لسه مضفتش خبرات.')}</p>
        ) : (
          <ol className="experience-list">
            {experiences.map((e) => (
              <li key={e.id}>
                <h3>{e.title}</h3>
                <p className="company">{e.company}</p>
                <p className="hint">
                  {monthLabel(e.from, lang)} — {e.to ? monthLabel(e.to, lang) : t('لحد دلوقتي')}
                </p>
                {e.description ? <DescLines text={e.description} /> : null}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-labelledby="v-edu">
        <Head id="v-edu" title={t('التعليم')} tab="education" add={t('ضيف أو عدّل')} />
        {degrees.length === 0 ? (
          <p className="hint">{t('لسه مضفتش مؤهلات.')}</p>
        ) : (
          <ol className="experience-list">
            {degrees.map((f) => (
              <li key={f.id}>
                <h3>{val(f, 'degree')}</h3>
                <p className="company">{val(f, 'school')}</p>
                <p className="hint">{val(f, 'year')}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" id="projects" aria-labelledby="v-projects">
        <Head id="v-projects" title={t('المشاريع')} tab="projects" add={t('ضيف أو عدّل')} />
        {projects.length === 0 ? (
          <p className="hint">{t('لسه مضفتش مشاريع.')}</p>
        ) : (
          <ol className="experience-list">
            {projects.map((p) => (
              <li key={p.id}>
                <h3>{p.name}</h3>
                {p.url ? (
                  <p className="company" dir="ltr">
                    <a href={p.url} target="_blank" rel="noopener noreferrer nofollow">
                      {p.text}
                    </a>
                  </p>
                ) : null}
                {p.description ? <DescLines text={p.description} /> : null}
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="panel" aria-labelledby="v-links">
        <Head id="v-links" title={t('اللينكات')} tab="links" add={t('ضيف أو عدّل')} />
        {links.length === 0 ? (
          <p className="hint">{t('لسه مضفتش لينكات.')}</p>
        ) : (
          <ul className="chips">
            {links.map((l) => (
              <li key={l.id}>
                <a href={l.url} target="_blank" rel="noopener noreferrer nofollow">
                  {t(LINK_SITES[l.site] as string)}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
