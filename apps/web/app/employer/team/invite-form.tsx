'use client';

import { SetupLinkResult } from '../../setup-link-result';
import { useActionState } from 'react';
import { keepFields } from '../../../lib/keep-fields';
import { inviteTeamAction, type InviteState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function InviteForm({ jobs }: { jobs: { id: string; title: string }[] }) {
  const t = useT();
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteTeamAction, {});
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <label htmlFor="team-email">{t('الإيميل')}</label>
      <input id="team-email" name="email" aria-required="true" type="email" dir="ltr" autoComplete="off" />
      <label htmlFor="team-role">{t('الدور')}</label>
      <select id="team-role" name="role" aria-required="true" defaultValue="">
        <option value="" disabled>
          {t('اختار الدور')}
        </option>
        <option value="recruiter">{t('مسؤول توظيف')}</option>
        <option value="dept_manager">{t('مدير قسم')}</option>
      </select>
      {jobs.length > 0 ? (
        <fieldset className="choices">
          <legend>{t('الوظايف اللي يشوفها مدير القسم')}</legend>
          {jobs.map((j) => (
            <label key={j.id} className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
              <input type="checkbox" name="job_ids" value={j.id} /> {j.title}
            </label>
          ))}
        </fieldset>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.invited ? (
        <div className="notice">
          <p role="status">{t('عملنا الدعوة.')}</p>
          <SetupLinkResult id="invite-link" email={state.invited.email} link={state.invited.link} emailed={state.invited.emailed} />
          <p className="hint">
            {t(
              state.invited.emailed
                ? 'اللينك بيشتغل مرة واحدة لمدة 72 ساعة.'
                : 'انسخه دلوقتي: مش هيظهر تاني. بيشتغل مرة واحدة لمدة 72 ساعة.',
            )}
          </p>
        </div>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنعمل الدعوة…') : t('ادعو العضو')}
      </button>
    </form>
  );
}
