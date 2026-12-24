import { newestFirst } from '../../../lib/experience-order';
import type { Fact } from '../../../lib/profile';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveExperienceAction } from './actions';
import { textDir } from '../../../lib/text-dir';
import { DescLines } from './desc-lines';
import { MIcon } from '../../material-icons';
import {
  BTN_SM,
  BTN_SMALL_DANGER,
  BTN_SMALL_OUT,
  CARD_LG,
  ERROR,
  FIELD,
  FOOT,
  GRID2,
  H2,
  H3,
  INPUT,
  ITEM,
  LABEL,
  NOTICE,
  SUB,
} from './edit-ui';

const RESULT: Record<string, string> = {
  saved: 'حفظنا الخبرة.',
  invalid: 'راجع البيانات: المسمى والشركة وبداية الشغل لازم يتكتبوا، ونهاية الشغل متكونش قبل البداية.',
  problem: 'معرفناش نحفظ الخبرة. جرب تاني.',
};

export interface Exp {
  id: string;
  title: string;
  company: string;
  from: string;
  to: string | null;
  description: string;
}

export const read = (f: Fact): Exp => {
  const v = f.value as Record<string, unknown>;
  const s = (k: string) => (typeof v[k] === 'string' ? (v[k] as string) : '');
  return {
    id: f.id,
    title: s('title'),
    company: s('company'),
    from: s('from'),
    to: typeof v.to === 'string' && v.to ? v.to : null,
    description: s('description'),
  };
};

export const monthLabel = (m: string, lang: string) => {
  const d = new Date(`${m}-01T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? m
    : new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
};

function ExperienceForm({ exp, t }: { exp?: Exp; t: (s: string) => string }) {
  const id = exp?.id ?? 'new';
  return (
    <form action={saveExperienceAction} className="flex flex-col gap-gutter-md">
      {exp ? <input type="hidden" name="id" value={exp.id} /> : null}
      <div className={GRID2}>
        <div className={FIELD}>
          <label className={LABEL} htmlFor={`exp-title-${id}`}>
            {t('المسمى الوظيفي')}
          </label>
          <input
            className={INPUT}
            id={`exp-title-${id}`}
            name="title"
            required
            maxLength={120}
            defaultValue={exp?.title}
            autoComplete="off"
          />
        </div>
        <div className={FIELD}>
          <label className={LABEL} htmlFor={`exp-company-${id}`}>
            {t('الشركة')}
          </label>
          <input
            className={INPUT}
            id={`exp-company-${id}`}
            name="company"
            required
            maxLength={120}
            defaultValue={exp?.company}
            autoComplete="off"
          />
        </div>
        <div className={FIELD}>
          <label className={LABEL} htmlFor={`exp-from-${id}`}>
            {t('من')}
          </label>
          <input className={INPUT} id={`exp-from-${id}`} name="from" type="month" required defaultValue={exp?.from} />
        </div>
        <div className={FIELD}>
          <label className={LABEL} htmlFor={`exp-to-${id}`}>
            {t('إلى')}
          </label>
          <input className={INPUT} id={`exp-to-${id}`} name="to" type="month" defaultValue={exp?.to ?? ''} />
        </div>
      </div>
      <label className="flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface">
        <input type="checkbox" name="current" value="yes" defaultChecked={exp ? exp.to === null : false} />
        {t('لسه شغال هناك')}
      </label>
      <div className={FIELD}>
        <label className={LABEL} htmlFor={`exp-desc-${id}`}>
          {t('اكتب نبذة عن شغلك (اختياري)')}
        </label>
        <textarea className={INPUT} id={`exp-desc-${id}`} name="description" rows={3} maxLength={1000} defaultValue={exp?.description} />
      </div>
      <div className="flex justify-end">
        <button type="submit" className={BTN_SM}>
          {exp ? t('احفظ التعديل') : t('ضيف الخبرة')}
        </button>
      </div>
    </form>
  );
}

/** Work experience, the way job sites show it: newest first, add, edit and delete. Companies see it with an application only. */
export async function ExperienceSection({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t, lang } = await getLangAndT();
  const items = facts
    .filter((f) => f.fact_type === 'experience')
    .map(read)
    .sort(newestFirst);
  const msg = result && RESULT[result] ? t(RESULT[result] as string) : null;
  return (
    <section className={`${CARD_LG} experience-card`} id="experience" aria-labelledby="experience-h">
      <input id="exp-toggle" type="checkbox" className="peer sr-only" defaultChecked={items.length === 0} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-col gap-1">
          <h2 id="experience-h" className={H2}>
            {t('الخبرات العملية')}
          </h2>
          <p className={SUB}>{t('الشركات اللي بتقدم عليها بس هي اللي بتشوف خبراتك.')}</p>
        </div>
        <label
          htmlFor="exp-toggle"
          className={`${BTN_SM} inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto peer-focus-visible:outline`}
        >
          <MIcon name="add" size={20} />
          {t('ضيف خبرة')}
        </label>
      </div>
      {msg ? (
        <p className={result === 'saved' ? NOTICE : ERROR} role={result === 'saved' ? 'status' : 'alert'}>
          {msg}
        </p>
      ) : null}
      {items.length === 0 ? (
        <div className={`${ITEM} flex-row items-center text-light-on-surface-variant`}>
          <MIcon name="work" size={24} />
          <span className="font-body text-body-md">{t('لسه مضفتش خبرات.')}</span>
        </div>
      ) : (
        <ol className="experience-list flex flex-col gap-gutter-md">
          {items.map((e) => (
            <li key={e.id}>
              <article className={ITEM}>
                <div
                  className="own-entry flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm"
                  dir={textDir(e.description || e.title)}
                >
                  <div className="flex flex-col gap-1">
                    <h3 className={H3}>{e.title}</h3>
                    <span className="font-label text-label-md text-light-primary">{e.company}</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant tabular-nums self-start">
                    <bdi>
                      {monthLabel(e.from, lang)} — {e.to ? monthLabel(e.to, lang) : t('لحد دلوقتي')}
                    </bdi>
                  </span>
                </div>
                {e.description ? <DescLines text={e.description} className={`${SUB} text-pretty`} /> : null}
                <div className={`${FOOT} items-start`}>
                  <details className="contents">
                    <summary className={`${BTN_SMALL_OUT} list-none`}>{t('تعديل')}</summary>
                    <div className="order-last basis-full pt-gutter-md">
                      <ExperienceForm exp={e} t={t} />
                    </div>
                  </details>
                  <form action={factAction}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="tab" value="experience" />
                    <button className={BTN_SMALL_DANGER} type="submit" name="action" value="delete">
                      {t('امسحها')}
                    </button>
                  </form>
                </div>
              </article>
            </li>
          ))}
        </ol>
      )}
      <div className="hidden peer-checked:block rounded-lg border border-light-outline-variant p-gutter-md bg-light-surface">
        <ExperienceForm t={t} />
      </div>
    </section>
  );
}
