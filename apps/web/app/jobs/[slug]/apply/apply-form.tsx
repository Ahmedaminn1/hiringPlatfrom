'use client';

import { useActionState } from 'react';
import type { ApplyForm } from '../../../../lib/candidate';
import { keepFields } from '../../../../lib/keep-fields';
import { numberLabel } from '../../../../lib/labels';
import { submitApplication, type ApplyState } from './actions';
import { useLoc } from '../../../../lib/i18n/client';

export function ApplyFormView({ slug, form, idempotencyKey }: { slug: string; form: ApplyForm; idempotencyKey: string }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<ApplyState, FormData>(submitApplication, {});
  const bad = new Set(state.fieldIds ?? []);
  const invalid = (id: string) => (bad.has(id) ? true : undefined);
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="job_id" value={form.job_id} />
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      <input type="hidden" name="text_version" value={form.consent.text_version ?? ''} />
      <input type="hidden" name="policy_version" value={form.consent.policy_version ?? ''} />

      {form.confirm_requirements.length > 0 ? (
        <fieldset>
          <legend>{t('أكّد الشروط دي')}</legend>
          <p className="hint">{t('لو إجابتك «لأ» تقدر تقدّم برضه. الشركة هي اللي هتقرر.')}</p>
          {form.confirm_requirements.map((r) => (
            <div key={r.id} className="field" role="group" aria-labelledby={`r-${r.id}`} aria-invalid={invalid(r.id)}>
              <p id={`r-${r.id}`} className="q">
                {r.text}
              </p>
              <div className="choices">
                <label className="choice">
                  <input type="radio" name={`r_${r.id}`} value="yes" /> {t('أيوه')}
                </label>
                <label className="choice">
                  <input type="radio" name={`r_${r.id}`} value="no" /> {t('لأ')}
                </label>
              </div>
            </div>
          ))}
        </fieldset>
      ) : null}

      {form.questions.length > 0 ? (
        <fieldset>
          <legend>{t('أسئلة الشركة')}</legend>
          {form.questions.map((q) => (
            <div key={q.id} className="field">
              {q.qtype === 'yes_no' ? (
                <div role="group" aria-labelledby={`q-${q.id}`} aria-invalid={invalid(q.id)}>
                  <p id={`q-${q.id}`} className="q">
                    {q.prompt}
                    {q.required ? '' : ` ${t('(اختياري)')}`}
                  </p>
                  <div className="choices">
                    <label className="choice">
                      <input type="radio" name={`q_${q.id}`} value="yes" /> {t('أيوه')}
                    </label>
                    <label className="choice">
                      <input type="radio" name={`q_${q.id}`} value="no" /> {t('لأ')}
                    </label>
                  </div>
                </div>
              ) : q.qtype === 'choice' ? (
                <>
                  <label htmlFor={`q-${q.id}`}>
                    {q.prompt}
                    {q.required ? '' : ` ${t('(اختياري)')}`}
                  </label>
                  <select id={`q-${q.id}`} name={`q_${q.id}`} defaultValue="" aria-invalid={invalid(q.id)}>
                    <option value="">{t('اختار')}</option>
                    {(q.options ?? []).map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <label htmlFor={`q-${q.id}`}>
                    {q.prompt}
                    {q.required ? '' : ` ${t('(اختياري)')}`}
                  </label>
                  <textarea id={`q-${q.id}`} name={`q_${q.id}`} rows={3} maxLength={2000} aria-invalid={invalid(q.id)} />
                </>
              )}
            </div>
          ))}
        </fieldset>
      ) : null}

      <fieldset>
        <legend>{t('الموافقة على معالجة بياناتك')}</legend>
        <p className="prose">{form.consent.body_ar}</p>
        {form.consent.policy_url ? (
          <p className="hint">
            <a href={form.consent.policy_url} target="_blank" rel="noopener noreferrer">
              {t('سياسة الخصوصية')}
            </a>
          </p>
        ) : null}
        <label className="check" htmlFor="consent">
          <input id="consent" name="consent" type="checkbox" aria-invalid={invalid('consent')} />{' '}
          {t('أنا موافق على معالجة بياناتي لتقديم الطلب ده')}
        </label>
        <label className="check" htmlFor="cv_consent">
          <input id="cv_consent" name="cv_consent" type="checkbox" aria-invalid={invalid('cv_consent')} />{' '}
          {t('أوافق صراحةً إن سيرتي الذاتية (CV) وبيانات ملفي من خبرة ومهارات وتعليم تتشاف للشركة دي')}
        </label>
      </fieldset>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنبعت الطلب…') : t('ابعت الطلب')}
      </button>
      <p className="hint">
        {t('الطلب بيتحسب من حصتك الأسبوعية ({used} من {limit}).', {
          used: numberLabel(form.quota.used, loc),
          limit: numberLabel(form.quota.weekly_limit, loc),
        })}
      </p>
    </form>
  );
}
