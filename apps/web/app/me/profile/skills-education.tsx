import type { Fact } from '../../../lib/profile';
import { getLangAndT } from '../../../lib/i18n/server';
import { factAction, saveEducationAction, saveSkillAction } from './actions';
import { MIcon } from '../../material-icons';
import { BTN, BTN_SMALL_DANGER, CARD_LG, ERROR, FIELD, FOOT, GRID2, H2, H3, INPUT, ITEM, LABEL, NOTICE, SUB } from './edit-ui';

const val = (f: Fact, k: string) => (typeof f.value[k] === 'string' ? (f.value[k] as string) : '');
export const LEVELS: Record<string, string> = { '1': 'مبتدئ', '2': 'كويس', '3': 'محترف' };
export const levelOf = (f: Fact) => (typeof f.value.level === 'number' ? (LEVELS[String(f.value.level)] ?? '') : '');
const usable = (f: Fact) => ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status);

export const skillsOf = (facts: Fact[]) => facts.filter((f) => f.fact_type === 'skill' && usable(f));
export const degreesOf = (facts: Fact[]) =>
  facts.filter((f) => f.fact_type === 'education' && usable(f)).sort((a, b) => (val(b, 'year') > val(a, 'year') ? 1 : -1));

function DeleteForm({ id, tab, label }: { id: string; tab: string; label: string }) {
  return (
    <form action={factAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="tab" value={tab} />
      <button className={BTN_SMALL_DANGER} type="submit" name="action" value="delete">
        {label}
      </button>
    </form>
  );
}

function Empty({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-4 flex items-center gap-gutter-sm text-light-on-surface-variant">
      <MIcon name={icon} size={24} />
      <span className="font-body text-body-md">{text}</span>
    </div>
  );
}

export async function SkillsEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const skills = skillsOf(facts);
  return (
    <section className={CARD_LG} id="skills" aria-labelledby="skills-h">
      <h2 id="skills-h" className={H2}>
        {t('المهارات')}
      </h2>
      {result === 'saved' ? (
        <p className={NOTICE} role="status">
          {t('حفظنا المهارة.')}
        </p>
      ) : result ? (
        <p className={ERROR} role="alert">
          {t('اكتب اسم المهارة (80 حرف بالكتير). لو وصلت للحد، امسح مهارة قديمة.')}
        </p>
      ) : null}
      {skills.length === 0 ? (
        <Empty icon="bolt" text={t('لسه مضفتش مهارات.')} />
      ) : (
        <ul className="flex flex-col divide-y divide-light-outline-variant rounded-lg border border-light-outline-variant bg-light-surface-container-low">
          {skills.map((f) => (
            <li key={f.id} className="px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-title text-title-md text-light-on-surface">{val(f, 'name')}</span>
                {levelOf(f) ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {t(levelOf(f))}
                  </span>
                ) : null}
              </div>
              <DeleteForm id={f.id} tab="skills" label={t('امسحها')} />
            </li>
          ))}
        </ul>
      )}
      <form action={saveSkillAction} className="flex flex-col gap-gutter-md pt-2 border-t border-light-outline-variant/60">
        <div className={GRID2}>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="skill-name">
              {t('اسم المهارة')}
            </label>
            <input
              className={INPUT}
              id="skill-name"
              name="name"
              required
              maxLength={80}
              autoComplete="off"
              placeholder={t('مثال: Excel، خدمة العملاء، TypeScript')}
            />
          </div>
          <div className={FIELD}>
            <label className={LABEL} htmlFor="skill-level">
              {t('مستواك فيها')}
            </label>
            <select className={INPUT} id="skill-level" name="level" defaultValue="">
              <option value="">{t('اختار')}</option>
              {Object.entries(LEVELS).map(([v, label]) => (
                <option key={v} value={v}>
                  {t(label)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className={BTN}>
            {t('ضيف المهارة')}
          </button>
        </div>
      </form>
    </section>
  );
}

export async function EducationEdit({ facts, result }: { facts: Fact[]; result?: string }) {
  const { t } = await getLangAndT();
  const degrees = degreesOf(facts);
  return (
    <section className={CARD_LG} id="education" aria-labelledby="education-h">
      <h2 id="education-h" className={H2}>
        {t('التعليم')}
      </h2>
      {result === 'saved' ? (
        <p className={NOTICE} role="status">
          {t('حفظنا المؤهل.')}
        </p>
      ) : result ? (
        <p className={ERROR} role="alert">
          {t('راجع البيانات: المؤهل والجهة والسنة (أربع أرقام) لازم يتكتبوا.')}
        </p>
      ) : null}
      {degrees.length === 0 ? (
        <Empty icon="school" text={t('لسه مضفتش مؤهلات.')} />
      ) : (
        <div className="flex flex-col gap-gutter-sm">
          {degrees.map((f) => (
            <article key={f.id} className={`${ITEM} sm:flex-row sm:items-center justify-between`}>
              <div className="flex flex-col gap-1">
                <h3 className={H3}>{val(f, 'degree')}</h3>
                <span className="font-label text-label-md text-light-primary">{val(f, 'school')}</span>
                <span className={`${SUB} tabular-nums`}>{val(f, 'year')}</span>
              </div>
              <DeleteForm id={f.id} tab="education" label={t('امسحه')} />
            </article>
          ))}
        </div>
      )}
      <form action={saveEducationAction} className="flex flex-col gap-gutter-md">
        <div className={FIELD}>
          <label className={LABEL} htmlFor="edu-degree">
            {t('المؤهل')}
          </label>
          <input
            className={INPUT}
            id="edu-degree"
            name="degree"
            required
            maxLength={120}
            autoComplete="off"
            placeholder={t('مثال: بكالوريوس تجارة')}
          />
        </div>
        <div className={FIELD}>
          <label className={LABEL} htmlFor="edu-school">
            {t('الجامعة أو المعهد')}
          </label>
          <input
            className={INPUT}
            id="edu-school"
            name="school"
            required
            maxLength={120}
            autoComplete="off"
            placeholder={t('مثال: جامعة عين شمس')}
          />
        </div>
        <div className={FIELD}>
          <label className={LABEL} htmlFor="edu-year">
            {t('سنة التخرج')}
          </label>
          <input
            className={`${INPUT} tabular-nums`}
            id="edu-year"
            name="year"
            placeholder="2024"
            required
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            autoComplete="off"
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className={BTN}>
            {t('ضيف المؤهل')}
          </button>
        </div>
      </form>
    </section>
  );
}
