'use client';

import { DescriptionField } from './description-field';
import { SearchSelect } from '../../search-select';
import { GenderBadge } from '../../gender-badge';
import { msg } from '../../../lib/i18n/lang';
import { Fragment, useActionState, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { CATEGORY_LABELS, MUST_ROWS, NICE_ROWS, QUESTION_ROWS, type FormValues } from '../../../lib/job-form';
import { keepFields } from '../../../lib/keep-fields';
import { saveJob, type JobFormState } from './actions';
import { useLoc } from '../../../lib/i18n/client';
import { salaryLabel } from '../../../lib/labels';

const EMPLOYMENT = [
  ['full_time', msg('دوام كامل')],
  ['part_time', msg('دوام جزئي')],
  ['freelance', msg('عمل حر')],
  ['internship', msg('تدريب')],
];
const WORKPLACE = [
  ['onsite', msg('من مقر الشركة')],
  ['remote', msg('عن بعد')],
  ['hybrid', msg('هجين')],
];
const GENDER = [
  ['any', msg('ذكور وإناث')],
  ['male', msg('ذكور')],
  ['female', msg('إناث')],
];
const SHIFT = [
  ['none', msg('من غير ورديات')],
  ['morning_evening', msg('صباحي ومسائي')],
  ['rotating', msg('ورديات متغيرة')],
];
const DAYS = [msg('الأحد'), msg('الإثنين'), msg('التلات'), msg('الأربع'), msg('الخميس'), msg('الجمعة'), msg('السبت')];
/** Every half hour of the day, plus a saved value that is not on the half hour. */
function timeSlots(current: string): string[] {
  const slots = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
  return current && !slots.includes(current) ? [...slots, current].sort() : slots;
}
/** 09:00 → 9:00 ص (the value stays 24-hour). */
function timeLabel(slot: string, lang: string): string {
  const [h = 0, m = 0] = slot.split(':').map(Number);
  const half = lang === 'ar' ? (h < 12 ? 'ص' : 'م') : h < 12 ? 'AM' : 'PM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${half}`;
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** The job card as it will look on the site, updated while the form is typed in. */
function JobPreview({ formRef, initial }: { formRef: RefObject<HTMLFormElement | null>; initial: FormValues }) {
  const loc = useLoc();
  const { t } = loc;
  const read = (form: HTMLFormElement | null) => {
    const get = (k: string) => {
      const el = form?.elements.namedItem(k);
      if (el && 'value' in el) return String(el.value ?? '');
      const x = initial[k];
      return Array.isArray(x) ? '' : (x ?? '');
    };
    return {
      title: get('title'),
      city: get('city'),
      category: get('category'),
      workplace: get('workplace'),
      gender: get('gender_pref'),
      employment: get('employment_type'),
      min: get('salary_min'),
      max: get('salary_max'),
    };
  };
  const [d, setD] = useState(() => read(null));
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const sync = () => setD(read(form));
    sync();
    form.addEventListener('input', sync);
    form.addEventListener('change', sync);
    return () => {
      form.removeEventListener('input', sync);
      form.removeEventListener('change', sync);
    };
  }, [formRef]);
  const min = Number(d.min.replace(/[^\d]/g, ''));
  const max = Number(d.max.replace(/[^\d]/g, ''));
  const salary = min > 0 && max >= min ? salaryLabel({ min, max, basis: 'net' }, loc) : null;
  const workplace = WORKPLACE.find(([c]) => c === d.workplace)?.[1];
  const employment = EMPLOYMENT.find(([c]) => c === d.employment)?.[1];
  const category = d.category ? CATEGORY_LABELS[d.category] : null;
  const chips = [workplace, employment, category].filter(Boolean) as string[];
  return (
    <aside className="jf-preview flex flex-col gap-gutter-md" aria-label={t('معاينة الكارت على الموقع')}>
      <h2 className="font-title text-title-md text-light-on-surface-variant">{t('معاينة الكارت على الموقع')}</h2>
      <article className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start gap-gutter-sm">
          <span
            className="w-11 h-11 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-md shrink-0"
            aria-hidden="true"
          >
            {d.title.trim().charAt(0) || '؟'}
          </span>
          <div className="flex flex-col gap-1 min-w-0">
            <h3 className="font-title text-title-md text-light-on-surface">{d.title.trim() || t('مسمى الوظيفة')}</h3>
            <p className="font-body text-body-md text-light-on-surface-variant">{d.city.trim() || t('المدينة')}</p>
          </div>
        </div>
        {chips.length > 0 || d.gender === 'male' || d.gender === 'female' ? (
          <div className="flex flex-wrap gap-gutter-xs">
            {chips.map((c) => (
              <span
                key={c}
                className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm"
              >
                {t(c)}
              </span>
            ))}
            <GenderBadge code={d.gender} t={t} />
          </div>
        ) : null}
        <div className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
          <span className="font-label text-label-md text-light-on-surface tabular-nums">{salary ?? t('المرتب هيتكتب هنا')}</span>
          <span className="font-label text-label-md text-light-primary">{t('التفاصيل')}</span>
        </div>
      </article>
    </aside>
  );
}

export function JobForm({ id, initial }: { id?: string; initial: FormValues }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<JobFormState, FormData>(saveJob, { errors: {} });
  const v = state.values ?? initial;
  const str = (k: string) => {
    const x = v[k];
    return Array.isArray(x) ? '' : (x ?? '');
  };
  const checked = (k: string) => str(k) === 'on';
  const err = (k: string) => state.errors[k];
  const Err = ({ k }: { k: string }) =>
    err(k) ? (
      <p id={`${k}-error`} className="error" role="alert" tabIndex={-1}>
        {err(k)}
      </p>
    ) : null;
  const invalid = (k: string) => (err(k) ? { 'aria-invalid': true as const, 'aria-describedby': `${k}-error` } : {});
  const Field = ({ k, label, children, wide }: { k: string; label: string; children: ReactNode; wide?: boolean }) => (
    <div className={wide ? 'jf-field jf-wide' : 'jf-field'}>
      <label htmlFor={k}>{label}</label>
      {children}
      <Err k={k} />
    </div>
  );
  const days = Array.isArray(v.work_days) ? v.work_days : [];

  // After a refused save the person is still at the button, far below: take them to the first thing to fix.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const form = formRef.current;
    if (!form || !state.formError) return;
    const target =
      form.querySelector<HTMLElement>('[aria-invalid="true"], p.error:not(#form-error)') ?? form.querySelector<HTMLElement>('#form-error');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  }, [state]);

  return (
    <form ref={formRef} action={action} onSubmit={keepFields(action)} className="form job-form jf-with-preview" noValidate>
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="job_title_id" value={str('job_title_id')} />
      <input type="hidden" name="track" value={str('track') || 'standard'} />
      {state.formError ? (
        <p className="error" role="alert" id="form-error" tabIndex={-1}>
          {state.formError}
        </p>
      ) : null}

      <section className="jf-card" aria-labelledby="jf-1">
        <h2 id="jf-1" className="step-title">
          {t('١. الوظيفة')}
        </h2>
        <div className="jf-grid">
          <Field k="category" label={t('القطاع')}>
            <SearchSelect
              aria-required="true"
              id="category"
              name="category"
              defaultValue={str('category')}
              placeholder={t('اختار القطاع')}
              emptyText={t('مفيش قطاع بالاسم ده')}
              options={Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label: t(label ?? '') }))}
              {...invalid('category')}
            />
          </Field>
          <Field k="title" label={t('مسمى الوظيفة')}>
            <input
              id="title"
              name="title"
              aria-required="true"
              type="text"
              maxLength={120}
              defaultValue={str('title')}
              {...invalid('title')}
            />
          </Field>
        </div>
        <Field k="description" label={t('وصف الوظيفة')} wide>
          <DescriptionField aria-required="true" defaultValue={str('description')} {...invalid('description')} />
        </Field>
        <div className="jf-grid jf-grid-4">
          <Field k="city" label={t('المدينة')}>
            <input id="city" name="city" aria-required="true" type="text" defaultValue={str('city')} {...invalid('city')} />
          </Field>
          <Field k="area" label={t('المنطقة (اختياري)')}>
            <input id="area" name="area" type="text" defaultValue={str('area')} />
          </Field>
          <Field k="employment_type" label={t('نوع التوظيف')}>
            <select
              id="employment_type"
              name="employment_type"
              aria-required="true"
              defaultValue={str('employment_type')}
              {...invalid('employment_type')}
            >
              <option value="" disabled>
                {t('اختار')}
              </option>
              {EMPLOYMENT.map(([c, l]) => (
                <option key={c} value={c}>
                  {t(l ?? '')}
                </option>
              ))}
            </select>
          </Field>
          <Field k="workplace" label={t('مكان الشغل')}>
            <select id="workplace" name="workplace" aria-required="true" defaultValue={str('workplace')} {...invalid('workplace')}>
              <option value="" disabled>
                {t('اختار')}
              </option>
              {WORKPLACE.map(([c, l]) => (
                <option key={c} value={c}>
                  {t(l ?? '')}
                </option>
              ))}
            </select>
          </Field>
          <Field k="gender_pref" label={t('الوظيفة لمين؟')}>
            <select id="gender_pref" name="gender_pref" defaultValue={str('gender_pref') || 'any'}>
              {GENDER.map(([c, l]) => (
                <option key={c} value={c}>
                  {t(l ?? '')}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className="jf-card" aria-labelledby="jf-2">
        <h2 id="jf-2" className="step-title">
          {t('٢. المواعيد والمرتب')}
        </h2>
        <fieldset className="days" data-required>
          <legend>{t('أيام الشغل')}</legend>
          {DAYS.map((d, i) => (
            <label key={d} className="check">
              <input type="checkbox" name="work_days" value={String(i)} defaultChecked={days.includes(String(i))} />
              <span>{t(d)}</span>
            </label>
          ))}
          <Err k="work_days" />
        </fieldset>
        <div className="jf-grid jf-grid-3">
          {(
            [
              ['start_time', msg('من الساعة (اختياري)')],
              ['end_time', msg('لحد الساعة')],
            ] as const
          ).map(([name, label]) => (
            <Fragment key={name}>
              <div className="jf-field">
                <label htmlFor={name}>{t(label)}</label>
                <select id={name} name={name} defaultValue={str(name)} {...invalid('times')}>
                  <option value="">{t('من غير ميعاد ثابت')}</option>
                  {timeSlots(str(name)).map((slot) => (
                    <option key={slot} value={slot}>
                      {timeLabel(slot, loc.lang)}
                    </option>
                  ))}
                </select>
              </div>
            </Fragment>
          ))}
          <Field k="weekly_hours" label={t('ساعات الشغل في الأسبوع')}>
            <input
              id="weekly_hours"
              name="weekly_hours"
              aria-required="true"
              type="text"
              inputMode="decimal"
              dir="ltr"
              defaultValue={str('weekly_hours')}
              {...invalid('weekly_hours')}
            />
          </Field>
        </div>
        <Err k="times" />
        <Field k="shift" label={t('الورديات')}>
          <select id="shift" name="shift" defaultValue={str('shift') || 'none'}>
            {SHIFT.map(([c, l]) => (
              <option key={c} value={c}>
                {t(l ?? '')}
              </option>
            ))}
          </select>
        </Field>

        <fieldset>
          <legend>{t('المرتب (داخلي، مش بيظهر للمرشحين إلا لو اخترت)')}</legend>
          <div className="jf-grid jf-grid-4">
            <Field k="salary_min" label={t('أقل مرتب (جنيه)')}>
              <input
                id="salary_min"
                name="salary_min"
                aria-required="true"
                type="text"
                inputMode="numeric"
                dir="ltr"
                defaultValue={str('salary_min')}
                {...invalid('salary_min')}
              />
            </Field>
            <Field k="salary_max" label={t('أعلى مرتب (جنيه)')}>
              <input
                id="salary_max"
                name="salary_max"
                aria-required="true"
                type="text"
                inputMode="numeric"
                dir="ltr"
                defaultValue={str('salary_max')}
                {...invalid('salary_max')}
              />
            </Field>
            <Field k="salary_basis" label={t('صافي ولا إجمالي')}>
              <select id="salary_basis" name="salary_basis" aria-required="true" defaultValue={str('salary_basis') || 'net'}>
                <option value="net">{t('صافي')}</option>
                <option value="gross">{t('إجمالي')}</option>
              </select>
            </Field>
            <Field k="salary_structure" label={t('شكل المرتب')}>
              <select id="salary_structure" name="salary_structure" defaultValue={str('salary_structure') || 'fixed'}>
                <option value="fixed">{t('ثابت')}</option>
                <option value="fixed_plus_commission">{t('ثابت وعمولة')}</option>
              </select>
            </Field>
          </div>
          <label className="check">
            <input type="checkbox" name="salary_show_in_ad" defaultChecked={checked('salary_show_in_ad')} />
            <span>{t('اظهر المرتب في الإعلان')}</span>
          </label>
        </fieldset>

        <div className="jf-grid">
          <label className="check">
            <input type="checkbox" name="confidential" defaultChecked={checked('confidential')} />
            <span>{t('اخفي اسم الشركة في الإعلان')}</span>
          </label>
          <Field k="shortlist_size" label={t('حجم القايمة المختصرة')}>
            <input
              id="shortlist_size"
              name="shortlist_size"
              type="text"
              inputMode="numeric"
              dir="ltr"
              defaultValue={str('shortlist_size') || '5'}
              {...invalid('shortlist_size')}
            />
          </Field>
        </div>
      </section>

      <section className="jf-card" aria-labelledby="jf-3">
        <h2 id="jf-3" className="step-title">
          {t('٣. الشروط والأسئلة')}
        </h2>
        <fieldset>
          <legend>{t('الشروط الأساسية (لحد {n})', { n: MUST_ROWS })}</legend>
          <p className="hint">
            {t('لو مش هتقدر تتأكد من الشرط من السيرة، علم عليه «مش متأكد منه»، وهيتحول لسؤال أيوه/لأ إجباري وقت التقديم.')}
          </p>
          {range(MUST_ROWS).map((i) => (
            <div key={i}>
              <label htmlFor={`must_${i}`}>{t('شرط أساسي {n}', { n: i })}</label>
              <input id={`must_${i}`} name={`must_${i}`} type="text" defaultValue={str(`must_${i}`)} {...invalid(`must_${i}`)} />
              <Err k={`must_${i}`} />
              <label className="check">
                <input type="checkbox" name={`must_${i}_uncertain`} defaultChecked={checked(`must_${i}_uncertain`)} />
                <span>{t('مش متأكد منه')}</span>
              </label>
            </div>
          ))}
        </fieldset>
        <fieldset>
          <legend>{t('مميزات إضافية (لحد {n})', { n: NICE_ROWS })}</legend>
          {range(NICE_ROWS).map((i) => (
            <div key={i}>
              <label htmlFor={`nice_${i}`}>{t('شرط مفضل {n}', { n: i })}</label>
              <input id={`nice_${i}`} name={`nice_${i}`} type="text" defaultValue={str(`nice_${i}`)} {...invalid(`nice_${i}`)} />
              <Err k={`nice_${i}`} />
            </div>
          ))}
        </fieldset>

        <fieldset>
          <legend>{t('أسئلة للمتقدم (اختياري، لحد {n})', { n: QUESTION_ROWS })}</legend>
          {range(QUESTION_ROWS).map((i) => (
            <div key={i}>
              <label htmlFor={`q_${i}_prompt`}>{t('سؤال {n}', { n: i })}</label>
              <input id={`q_${i}_prompt`} name={`q_${i}_prompt`} type="text" defaultValue={str(`q_${i}_prompt`)} {...invalid(`q_${i}`)} />
              <label htmlFor={`q_${i}_type`}>{t('نوع السؤال {n}', { n: i })}</label>
              <select id={`q_${i}_type`} name={`q_${i}_type`} defaultValue={str(`q_${i}_type`) || 'yes_no'}>
                <option value="yes_no">{t('أيوه / لأ')}</option>
                <option value="choice">{t('اختيار من متعدد')}</option>
                <option value="text">{t('إجابة مكتوبة')}</option>
              </select>
              <label htmlFor={`q_${i}_options`}>{t('اختيارات السؤال {n} (كل اختيار في سطر، للاختيار من متعدد بس)', { n: i })}</label>
              <textarea id={`q_${i}_options`} name={`q_${i}_options`} rows={3} defaultValue={str(`q_${i}_options`)} />
              <label className="check">
                <input type="checkbox" name={`q_${i}_required`} defaultChecked={checked(`q_${i}_required`)} />
                <span>{t('إجباري')}</span>
              </label>
              <Err k={`q_${i}`} />
            </div>
          ))}
        </fieldset>
      </section>

      {/* Before the save button: on a phone the company sees the card just before saving; on a wide screen the grid puts it beside the form. */}
      <JobPreview formRef={formRef} initial={initial} />
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنحفظ…') : id ? t('احفظ التعديل') : t('احفظ كمسودة')}
      </button>
    </form>
  );
}
