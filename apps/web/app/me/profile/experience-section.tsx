import type { Fact } from '../../../lib/profile';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveExperienceAction } from './actions';

const RESULT: Record<string, string> = {
  saved: 'حفظنا الخبرة.',
  invalid: 'راجع البيانات: المسمى والشركة وبداية الشغل لازم يتكتبوا، ونهاية الشغل متكونش قبل البداية.',
  problem: 'معرفناش نحفظ الخبرة. جرّب تاني.',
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
    <form action={saveExperienceAction} className="form experience-form">
      {exp ? <input type="hidden" name="id" value={exp.id} /> : null}
      <label htmlFor={`exp-title-${id}`}>{t('المسمى الوظيفي')}</label>
      <input id={`exp-title-${id}`} name="title" required maxLength={120} defaultValue={exp?.title} autoComplete="off" />
      <label htmlFor={`exp-company-${id}`}>{t('الشركة')}</label>
      <input id={`exp-company-${id}`} name="company" required maxLength={120} defaultValue={exp?.company} autoComplete="off" />
      <div className="experience-dates">
        <div>
          <label htmlFor={`exp-from-${id}`}>{t('من')}</label>
          <input id={`exp-from-${id}`} name="from" type="month" required defaultValue={exp?.from} />
        </div>
        <div>
          <label htmlFor={`exp-to-${id}`}>{t('إلى')}</label>
          <input id={`exp-to-${id}`} name="to" type="month" defaultValue={exp?.to ?? ''} />
        </div>
      </div>
      <label className="check">
        <input type="checkbox" name="current" value="yes" defaultChecked={exp ? exp.to === null : false} />
        {t('لسه شغال هناك')}
      </label>
      <label htmlFor={`exp-desc-${id}`}>{t('اكتب نبذة عن شغلك (اختياري)')}</label>
      <textarea id={`exp-desc-${id}`} name="description" rows={3} maxLength={1000} defaultValue={exp?.description} />
      <button type="submit" className="button">
        {exp ? t('احفظ التعديل') : t('ضيف الخبرة')}
      </button>
    </form>
  );
}

/** Work experience, the way job sites show it: newest first, add, edit and delete. Companies see it with an application only. */
export async function ExperienceSection({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t, lang } = await getLangAndT();
  const items = facts
    .filter((f) => f.fact_type === 'experience')
    .map(read)
    .sort((a, b) => (b.from > a.from ? 1 : b.from < a.from ? -1 : 0));
  const msg = result && RESULT[result] ? t(RESULT[result] as string) : null;
  return (
    <section className="panel" id="experience" aria-labelledby="experience-h">
      <h2 id="experience-h">{t('الخبرات العملية')}</h2>
      {msg ? (
        <p className={result === 'saved' ? 'notice' : 'error'} role={result === 'saved' ? 'status' : 'alert'}>
          {msg}
        </p>
      ) : null}
      <p className="hint">{t('الشركات اللي بتقدّم عليها بس هي اللي بتشوف خبراتك.')}</p>
      {items.length === 0 ? (
        <p className="hint empty">{t('لسه مضفتش خبرات.')}</p>
      ) : (
        <ol className="experience-list">
          {items.map((e) => (
            <li key={e.id}>
              <h3>{e.title}</h3>
              <p className="company">{e.company}</p>
              <p className="hint">
                {monthLabel(e.from, lang)} — {e.to ? monthLabel(e.to, lang) : t('لحد دلوقتي')}
              </p>
              {e.description ? <p>{e.description}</p> : null}
              <details>
                <summary>{t('تعديل')}</summary>
                <ExperienceForm exp={e} t={t} />
              </details>
              <form action={factAction} className="inline-form">
                <input type="hidden" name="id" value={e.id} />
                <input type="hidden" name="tab" value="experience" />
                <button className="button secondary" type="submit" name="action" value="delete">
                  {t('امسحها')}
                </button>
              </form>
            </li>
          ))}
        </ol>
      )}
      <details open={items.length === 0}>
        <summary>{t('ضيف خبرة')}</summary>
        <ExperienceForm t={t} />
      </details>
    </section>
  );
}
