'use client';

import { useActionState } from 'react';
import { keepFields } from '../../../lib/keep-fields';
import { JOB_SEARCH } from '../../../lib/labels';
import type { Profile } from '../../../lib/profile';
import { saveProfileAction, type ProfileState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function ProfileForm({ profile }: { profile: Profile }) {
  const t = useT();
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfileAction, {});
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <div className="field">
        <label htmlFor="full_name">{t('الاسم')}</label>
        <input id="full_name" name="full_name" type="text" maxLength={120} defaultValue={profile.full_name} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="city">{t('المحافظة')}</label>
        <input id="city" name="city" type="text" maxLength={80} defaultValue={profile.city ?? ''} />
      </div>
      <div className="field">
        <label htmlFor="area">{t('المنطقة')}</label>
        <input id="area" name="area" type="text" maxLength={80} defaultValue={profile.area ?? ''} />
      </div>
      <div className="field">
        <label htmlFor="email">{t('الإيميل')}</label>
        <input id="email" name="email" type="email" dir="ltr" defaultValue={profile.email ?? ''} autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="job_search_status">{t('بتدوّر على شغل؟')}</label>
        <select id="job_search_status" name="job_search_status" defaultValue={profile.job_search_status ?? ''}>
          <option value="">{t('اختار')}</option>
          {Object.entries(JOB_SEARCH).map(([code, label]) => (
            <option key={code} value={code}>
              {t(label)}
            </option>
          ))}
        </select>
      </div>
      {state.done ? (
        <p className="notice" role="status">
          {t('البيانات اتحفظت.')}
        </p>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {t('احفظ')}
      </button>
    </form>
  );
}
