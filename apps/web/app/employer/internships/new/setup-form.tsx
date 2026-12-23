'use client';

import { startTransition, useActionState, type FormEvent } from 'react';
import { PAY_METHODS, type Internship } from '../../../../lib/internships';
import { CATEGORIES, CATEGORY_LABELS } from '../../../../lib/job-form';
import { setupAction, type SetupState } from './actions';
import { useT } from '../../../../lib/i18n/client';

export function SetupForm({
  mentors,
  initial,
}: {
  mentors: { id: string; full_name: string }[];
  /** An existing draft to change; without it the form makes a new internship. */
  initial?: Internship;
}) {
  const t = useT();
  const plan = initial?.learning_plan ?? [];
  const [state, action, pending] = useActionState<SetupState, FormData>(setupAction, {});
  // Sent by hand so React keeps what was typed after a refusal; the pressed button says whether to publish.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => action(data));
  };

  return (
    <form onSubmit={submit} noValidate>
      {initial ? <input type="hidden" name="internship_id" value={initial.id} /> : null}
      <section className="panel form" aria-labelledby="s1">
        <h2 id="s1">{t('١. الأساسيات')}</h2>
        <label htmlFor="category">{t('المجال')}</label>
        <select id="category" name="category" aria-required="true" defaultValue={initial?.category ?? ''}>
          <option value="">{t('اختار المجال')}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {t(CATEGORY_LABELS[c] ?? c)}
            </option>
          ))}
        </select>
        <div className="fields">
          <div>
            <label htmlFor="starts_on">{t('بيبدأ إمتى؟')}</label>
            <input id="starts_on" name="starts_on" aria-required="true" type="date" dir="ltr" defaultValue={initial?.starts_on} />
          </div>
          <div>
            <label htmlFor="weeks">{t('المدة (أسابيع، من 4 لـ 12)')}</label>
            <input
              id="weeks"
              name="weeks"
              aria-required="true"
              type="text"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(initial?.weeks ?? 8)}
            />
          </div>
        </div>
        <label htmlFor="title">{t('المسمى')}</label>
        <input id="title" name="title" aria-required="true" type="text" maxLength={120} defaultValue={initial?.title} />
        <label htmlFor="description">{t('وصف التدريب')}</label>
        <textarea id="description" name="description" aria-required="true" rows={3} maxLength={3000} defaultValue={initial?.description} />
        <div className="fields">
          <div>
            <label htmlFor="seats">{t('عدد الأماكن')}</label>
            <input id="seats" name="seats" type="text" inputMode="numeric" dir="ltr" defaultValue={String(initial?.seats ?? 2)} />
          </div>
          <div>
            <label htmlFor="hours_per_week">{t('الساعات أسبوعيا')}</label>
            <input
              id="hours_per_week"
              name="hours_per_week"
              type="text"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(initial?.hours_per_week ?? 25)}
            />
          </div>
          <div>
            <label htmlFor="workplace">{t('مكان التدريب')}</label>
            <select id="workplace" name="workplace" defaultValue={initial?.workplace ?? 'hybrid'}>
              <option value="onsite">{t('من مقر الشركة')}</option>
              <option value="remote">{t('عن بعد')}</option>
              <option value="hybrid">{t('هجين')}</option>
            </select>
          </div>
        </div>
        <p className="hint">{t('ممنوع شرط «سنين خبرة» في التدريب. الفرز بمهمة الدخول.')}</p>
      </section>

      <section className="panel form" aria-labelledby="s2">
        <h2 id="s2">{t('٢. المكافأة')}</h2>
        <div className="fields">
          <div>
            <label htmlFor="stipend_monthly">{t('المكافأة الشهرية (صافي، جنيه)')}</label>
            <input
              id="stipend_monthly"
              name="stipend_monthly"
              aria-required="true"
              type="text"
              inputMode="numeric"
              dir="ltr"
              defaultValue={initial ? String(initial.stipend_monthly) : undefined}
            />
          </div>
          <div>
            <label htmlFor="stipend_method">{t('طريقة الدفع')}</label>
            <select id="stipend_method" name="stipend_method" defaultValue={initial?.stipend_method ?? 'instapay'}>
              {Object.entries(PAY_METHODS).map(([code, label]) => (
                <option key={code} value={code}>
                  {t(label)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="hint">{t('الشركة بتدفع للمتدرب مباشرة، والمتدرب بيأكد الوصول.')}</p>
      </section>

      <section className="panel form" aria-labelledby="s3">
        <h2 id="s3">{t('٣. المدرب')}</h2>
        <div className="fields">
          <div>
            <label htmlFor="mentor_staff_id">{t('المدرب (من فريقك)')}</label>
            <select id="mentor_staff_id" name="mentor_staff_id" aria-required="true" defaultValue={initial?.mentor_staff_id ?? ''}>
              <option value="">{t('اختار')}</option>
              {mentors.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mentor_hours_per_week">{t('ساعات إشراف أسبوعيا')}</label>
            <input
              id="mentor_hours_per_week"
              name="mentor_hours_per_week"
              type="text"
              inputMode="numeric"
              dir="ltr"
              defaultValue={String(initial?.mentor_hours_per_week ?? 3)}
            />
          </div>
        </div>
        <label htmlFor="mentor_background">{t('خبرته في التخصص')}</label>
        <textarea
          id="mentor_background"
          name="mentor_background"
          aria-required="true"
          rows={2}
          maxLength={1000}
          defaultValue={initial?.mentor_background}
        />
      </section>

      <section className="panel form" aria-labelledby="s4">
        <h2 id="s4">{t('٤. خطة التعلم (3 مخرجات على الأقل)')}</h2>
        {[1, 2, 3, 4].map((n) => (
          <fieldset key={n}>
            <legend>
              {t('مخرج {n}', { n })}
              {n === 4 ? ` ${t('(اختياري)')}` : ''}
            </legend>
            <div className="fields">
              <div>
                <label htmlFor={`from_${n}`}>{t('من أسبوع')}</label>
                <input
                  id={`from_${n}`}
                  name={`from_${n}`}
                  aria-required={n < 4}
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  defaultValue={String(plan[n - 1]?.week_from ?? n * 2 - 1)}
                />
              </div>
              <div>
                <label htmlFor={`to_${n}`}>{t('لأسبوع')}</label>
                <input
                  id={`to_${n}`}
                  name={`to_${n}`}
                  aria-required={n < 4}
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  defaultValue={String(plan[n - 1]?.week_to ?? n * 2)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor={`goal_${n}`}>{t('هيتعلم إيه {n}', { n })}</label>
                <input
                  id={`goal_${n}`}
                  name={`goal_${n}`}
                  aria-required={n < 4}
                  type="text"
                  maxLength={120}
                  defaultValue={plan[n - 1]?.title}
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor={`deliverable_${n}`}>{t('هيسلم إيه {n}', { n })}</label>
                <input
                  id={`deliverable_${n}`}
                  name={`deliverable_${n}`}
                  aria-required={n < 4}
                  type="text"
                  maxLength={300}
                  defaultValue={plan[n - 1]?.deliverable}
                />
              </div>
            </div>
          </fieldset>
        ))}
      </section>

      <section className="panel form" aria-labelledby="s5">
        <h2 id="s5">{t('٥. مهمة الدخول')}</h2>
        <label htmlFor="entry_task">{t('المهمة')}</label>
        <textarea id="entry_task" name="entry_task" aria-required="true" rows={2} maxLength={1000} defaultValue={initial?.entry_task} />
        <label htmlFor="entry_task_minutes">{t('المدة المتوقعة')}</label>
        <select id="entry_task_minutes" name="entry_task_minutes" defaultValue={String(initial?.entry_task_minutes ?? 30)}>
          <option value="15">{t('15 دقيقة')}</option>
          <option value="30">{t('30 دقيقة')}</option>
          <option value="60">{t('ساعة')}</option>
          <option value="90">{t('ساعة ونص')}</option>
        </select>
        <p className="caution">{t('المهمة لازم تبقى قصيرة ومش شغل تجاري الشركة تستخدمه.')}</p>
      </section>

      <section className="panel form decision" aria-labelledby="s6">
        <h2 id="s6">{t('جاهز للنشر؟')}</h2>
        <label className="check">
          <input type="checkbox" name="commitment" />
          <span>{t('نلتزم بدفع المكافأة في ميعادها وبساعات الإشراف المكتوبة.')}</span>
        </label>
        {state.error ? (
          <p className="error" role="alert">
            {state.error}
          </p>
        ) : null}
        <button className="button" type="submit" name="intent" value="publish" disabled={pending}>
          {t('انشر التدريب')}
        </button>
        <button className="button secondary" type="submit" name="intent" value="save" disabled={pending}>
          {initial ? t('احفظ التعديل') : t('احفظ مسودة')}
        </button>
      </section>
    </form>
  );
}
