import type { Fact } from '../../../lib/profile';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveEducationAction, saveSkillAction } from './actions';

const val = (f: Fact, k: string) => (typeof f.value[k] === 'string' ? (f.value[k] as string) : '');
export const LEVELS: Record<string, string> = { '1': 'مبتدئ', '2': 'كويس', '3': 'محترف' };
export const levelOf = (f: Fact) => (typeof f.value.level === 'number' ? (LEVELS[String(f.value.level)] ?? '') : '');
const usable = (f: Fact) => ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status);

export const skillsOf = (facts: Fact[]) => facts.filter((f) => f.fact_type === 'skill' && usable(f));
export const degreesOf = (facts: Fact[]) =>
  facts.filter((f) => f.fact_type === 'education' && usable(f)).sort((a, b) => (val(b, 'year') > val(a, 'year') ? 1 : -1));

function DeleteForm({ id, tab, label }: { id: string; tab: string; label: string }) {
  return (
    <form action={factAction} className="inline-form">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="tab" value={tab} />
      <button className="button secondary" type="submit" name="action" value="delete">
        {label}
      </button>
    </form>
  );
}

export async function SkillsEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const skills = skillsOf(facts);
  return (
    <section className="panel" id="skills" aria-labelledby="skills-h">
      <h2 id="skills-h">{t('المهارات')}</h2>
      {result === 'saved' ? (
        <p className="notice" role="status">
          {t('حفظنا المهارة.')}
        </p>
      ) : result ? (
        <p className="error" role="alert">
          {t('اكتب اسم المهارة (80 حرف بالكتير). لو وصلت للحد، امسح مهارة قديمة.')}
        </p>
      ) : null}
      {skills.length === 0 ? (
        <p className="hint empty">{t('لسه مضفتش مهارات.')}</p>
      ) : (
        <ul className="skill-list">
          {skills.map((f) => (
            <li key={f.id}>
              <span>
                {val(f, 'name')}
                {levelOf(f) ? <span className="hint"> · {t(levelOf(f))}</span> : null}
              </span>
              <DeleteForm id={f.id} tab="skills" label={t('امسحها')} />
            </li>
          ))}
        </ul>
      )}
      <form action={saveSkillAction} className="form">
        <label htmlFor="skill-name">{t('اسم المهارة')}</label>
        <input
          id="skill-name"
          name="name"
          required
          maxLength={80}
          autoComplete="off"
          placeholder={t('مثال: Excel، خدمة العملاء، TypeScript')}
        />
        <label htmlFor="skill-level">{t('مستواك فيها')}</label>
        <select id="skill-level" name="level" defaultValue="">
          <option value="">{t('اختار')}</option>
          {Object.entries(LEVELS).map(([v, label]) => (
            <option key={v} value={v}>
              {t(label)}
            </option>
          ))}
        </select>
        <button type="submit" className="button">
          {t('ضيف المهارة')}
        </button>
      </form>
    </section>
  );
}

export async function EducationEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const degrees = degreesOf(facts);
  return (
    <section className="panel" id="education" aria-labelledby="education-h">
      <h2 id="education-h">{t('التعليم')}</h2>
      {result === 'saved' ? (
        <p className="notice" role="status">
          {t('حفظنا المؤهل.')}
        </p>
      ) : result ? (
        <p className="error" role="alert">
          {t('راجع البيانات: المؤهل والجهة والسنة (أربع أرقام) لازم يتكتبوا.')}
        </p>
      ) : null}
      {degrees.length === 0 ? (
        <p className="hint empty">{t('لسه مضفتش مؤهلات.')}</p>
      ) : (
        <ol className="experience-list">
          {degrees.map((f) => (
            <li key={f.id}>
              <h3>{val(f, 'degree')}</h3>
              <p className="company">{val(f, 'school')}</p>
              <p className="hint">{val(f, 'year')}</p>
              <DeleteForm id={f.id} tab="education" label={t('امسحه')} />
            </li>
          ))}
        </ol>
      )}
      <form action={saveEducationAction} className="form">
        <label htmlFor="edu-degree">{t('المؤهل')}</label>
        <input id="edu-degree" name="degree" required maxLength={120} autoComplete="off" placeholder={t('مثال: بكالوريوس تجارة')} />
        <label htmlFor="edu-school">{t('الجامعة أو المعهد')}</label>
        <input id="edu-school" name="school" required maxLength={120} autoComplete="off" placeholder={t('مثال: جامعة عين شمس')} />
        <label htmlFor="edu-year">{t('سنة التخرج')}</label>
        <input
          id="edu-year"
          name="year"
          placeholder="2024"
          required
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          autoComplete="off"
        />
        <button type="submit" className="button">
          {t('ضيف المؤهل')}
        </button>
      </form>
    </section>
  );
}
