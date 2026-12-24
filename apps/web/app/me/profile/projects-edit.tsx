import type { Fact } from '../../../lib/profile';
import { projectsOf } from '../../../lib/profile-projects';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveProjectAction } from './actions';
import { MIcon } from '../../material-icons';
import { textDir } from '../../../lib/text-dir';
import { DescLines } from './desc-lines';
import { BTN, BTN_SMALL_DANGER, CARD_LG, ERROR, FIELD, GRID2, H2, H3, INPUT, ITEM, LABEL, NOTICE, SUB } from './edit-ui';

export async function ProjectsEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const projects = projectsOf(facts);
  return (
    <section className={CARD_LG} id="projects" aria-labelledby="projects-h">
      <div className="flex flex-col gap-1">
        <h2 id="projects-h" className={H2}>
          {t('المشاريع')}
        </h2>
        <p className={SUB}>{t('أي شغل عملته بنفسك: موقع أو تطبيق أو تصميم. اكتب كل نقطة في سطر، وحط اللينك لو في.')}</p>
      </div>
      {result === 'saved' ? (
        <p className={NOTICE} role="status">
          {t('حفظنا المشروع.')}
        </p>
      ) : result ? (
        <p className={ERROR} role="alert">
          {t('راجع المشروع: الاسم لازم يتكتب، واللينك يبدأ بـ https. (12 مشروع بالكتير)')}
        </p>
      ) : null}
      {projects.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-4 flex items-center gap-gutter-sm text-light-on-surface-variant">
          <MIcon name="code" size={24} />
          <span className="font-body text-body-md">{t('لسه مضفتش مشاريع.')}</span>
        </div>
      ) : (
        <ol className="flex flex-col gap-gutter-md">
          {projects.map((p) => (
            <li key={p.id}>
              <article className={ITEM}>
                <h3 className={`own-entry ${H3}`} dir={textDir(p.description || p.name)}>
                  {p.name}
                </h3>
                {p.url ? (
                  <a
                    className="font-label text-label-md text-light-primary hover:underline self-start"
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    dir="ltr"
                  >
                    {p.text}
                  </a>
                ) : null}
                {p.description ? <DescLines text={p.description} className={`${SUB} text-pretty`} /> : null}
                <form action={factAction} className="flex items-center gap-gutter-sm pt-2 border-t border-light-outline-variant/60">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="tab" value="projects" />
                  <button className={BTN_SMALL_DANGER} type="submit" name="action" value="delete">
                    {t('امسحه')}
                  </button>
                </form>
              </article>
            </li>
          ))}
        </ol>
      )}
      <form action={saveProjectAction} className="flex flex-col gap-gutter-md pt-2 border-t border-light-outline-variant/60">
        <div className={GRID2}>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="project-name">
              {t('اسم المشروع')}
            </label>
            <input className={INPUT} id="project-name" name="name" required maxLength={120} autoComplete="off" />
          </div>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="project-url">
              {t('لينك المشروع (اختياري)')}
            </label>
            <input
              className={INPUT}
              id="project-url"
              name="url"
              type="text"
              inputMode="url"
              dir="ltr"
              maxLength={300}
              placeholder="github.com/your-name/project"
              autoComplete="off"
            />
          </div>
        </div>
        <div className={FIELD}>
          <label className={LABEL} htmlFor="project-desc">
            {t('وصف المشروع (اختياري)')}
          </label>
          <textarea className={INPUT} id="project-desc" name="description" rows={4} maxLength={1000} />
        </div>
        <div className="flex justify-end">
          <button type="submit" className={BTN}>
            {t('ضيف المشروع')}
          </button>
        </div>
      </form>
    </section>
  );
}
