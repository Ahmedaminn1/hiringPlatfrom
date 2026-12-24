import { newestFirst } from '../../../lib/experience-order';
import { SiteLogo } from '../../site-logo';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { MIcon, type MIconName } from '../../material-icons';
import type { Fact } from '../../../lib/profile';
import { getLangAndT } from '../../../lib/i18n/server';
import { monthLabel, read } from './experience-section';
import { projectsOf } from '../../../lib/profile-projects';
import { LINK_SITES, linksOf } from '../../../lib/profile-links';
import { textDir } from '../../../lib/text-dir';
import { DescLines } from './desc-lines';
import { degreesOf, levelOf, skillsOf } from './skills-education';

const EDIT = '/me/profile/edit';
const val = (f: Fact, k: string) => (typeof f.value[k] === 'string' ? (f.value[k] as string) : '');

/** One part of the profile: its name, an edit link once there is something to edit, and otherwise what to add and why. */
function Part(props: {
  id: string;
  anchor?: string;
  icon: MIconName;
  title: string;
  tab: string;
  count: number;
  edit: string;
  empty: string;
  why: string;
  add: string;
  children: ReactNode;
}) {
  const href = `${EDIT}?tab=${props.tab}`;
  return (
    <section className="pf-part" id={props.anchor} aria-labelledby={props.id}>
      <div className="pf-head">
        <span className="pf-mark" aria-hidden="true">
          <MIcon name={props.icon} size={20} />
        </span>
        <h2 id={props.id}>{props.title}</h2>
        {props.count > 0 ? (
          <Link className="pf-edit" href={href} aria-label={`${props.edit}: ${props.title}`}>
            <MIcon name="edit" size={16} />
            {props.edit}
          </Link>
        ) : null}
      </div>
      <div className="pf-body">
        {props.count > 0 ? (
          props.children
        ) : (
          <div className="pf-empty">
            <p>
              <strong>{props.empty}</strong>
              <span>{props.why}</span>
            </p>
            <Link className="pf-add" href={href}>
              <MIcon name="add" size={18} />
              {props.add}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/** The profile as others read it: skills, work experience, education, projects and links. Nothing to type here. */
export async function ProfileSections({ facts }: { facts: Fact[] }) {
  const { t, lang } = await getLangAndT();
  const skills = skillsOf(facts);
  const degrees = degreesOf(facts);
  const links = linksOf(facts);
  const projects = projectsOf(facts);
  const experiences = facts
    .filter((f) => f.fact_type === 'experience' && ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status))
    .map(read)
    .sort(newestFirst);
  const edit = t('عدل');
  return (
    <div className="pf-sheet">
      <Part
        id="v-skills"
        icon="bolt"
        title={t('المهارات')}
        tab="skills"
        count={skills.length}
        edit={edit}
        empty={t('لسه مضفتش مهارات.')}
        why={t('الشركة بتشوف مهاراتك مع طلبك.')}
        add={t('ضيف مهارة')}
      >
        <ul className="pf-skills">
          {skills.map((f) => (
            <li key={f.id}>
              <bdi>{val(f, 'name')}</bdi>
              {levelOf(f) ? (
                <span className="pf-level">
                  <span className="pf-bars" aria-hidden="true">
                    {[1, 2, 3].map((n) => (
                      <i key={n} className={n <= Number(f.value.level) ? 'on' : undefined} />
                    ))}
                  </span>
                  {t(levelOf(f))}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </Part>
      <Part
        id="v-exp"
        anchor="experience"
        icon="work"
        title={t('الخبرات العملية')}
        tab="experience"
        count={experiences.length}
        edit={edit}
        empty={t('لسه مضفتش خبرات.')}
        why={t('اكتب آخر شغل اشتغلته، حتى لو كان تدريب.')}
        add={t('ضيف خبرة')}
      >
        <ol className="experience-list pf-line">
          {experiences.map((e) => (
            <li key={e.id}>
              <div className="own-entry" dir={textDir(e.description || e.title)}>
                <h3>{e.title}</h3>
                <p className="company">{e.company}</p>
                <p className="pf-when">
                  <bdi>
                    {monthLabel(e.from, lang)} — {e.to ? monthLabel(e.to, lang) : t('لحد دلوقتي')}
                  </bdi>
                </p>
                {e.description ? <DescLines text={e.description} /> : null}
              </div>
            </li>
          ))}
        </ol>
      </Part>
      <Part
        id="v-edu"
        icon="school"
        title={t('التعليم')}
        tab="education"
        count={degrees.length}
        edit={edit}
        empty={t('لسه مضفتش مؤهلات.')}
        why={t('ضيف آخر مؤهل أخدته.')}
        add={t('ضيف مؤهل')}
      >
        <ol className="experience-list pf-line">
          {degrees.map((f) => (
            <li key={f.id}>
              <div className="own-entry" dir={textDir(val(f, 'degree'), val(f, 'school'))}>
                <h3>{val(f, 'degree')}</h3>
                <p className="company">{val(f, 'school')}</p>
                <p className="pf-when">{val(f, 'year')}</p>
              </div>
            </li>
          ))}
        </ol>
      </Part>
      <Part
        id="v-projects"
        anchor="projects"
        icon="code"
        title={t('المشاريع')}
        tab="projects"
        count={projects.length}
        edit={edit}
        empty={t('لسه مضفتش مشاريع.')}
        why={t('حاجة عملتها بإيدك بتفرق مع الشركة.')}
        add={t('ضيف مشروع')}
      >
        <ol className="experience-list pf-line">
          {projects.map((p) => (
            <li key={p.id}>
              <div className="own-entry" dir={textDir(p.description || p.name)}>
                <h3>{p.name}</h3>
                {p.url ? (
                  <p className="company">
                    <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" dir="ltr">
                      {p.text}
                    </a>
                  </p>
                ) : null}
                {p.description ? <DescLines text={p.description} /> : null}
              </div>
            </li>
          ))}
        </ol>
      </Part>
      <Part
        id="v-links"
        icon="link"
        title={t('اللينكات')}
        tab="links"
        count={links.length}
        edit={edit}
        empty={t('لسه مضفتش لينكات.')}
        why={t('لينكدإن أو معرض أعمالك لو عندك.')}
        add={t('ضيف لينك')}
      >
        <ul className="pf-links">
          {links.map((l) => (
            <li key={l.id}>
              <a href={l.url} target="_blank" rel="noopener noreferrer nofollow">
                <SiteLogo url={l.url} size={24} />
                <span className="pf-link-text">
                  <strong>{t(LINK_SITES[l.site] as string)}</strong>
                  <span dir="ltr">{l.text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Part>
    </div>
  );
}
