'use client';

import Link from 'next/link';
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
    <form action={action} onSubmit={keepFields(action)} className="form profile-cards" noValidate>
      <section className="panel" aria-labelledby="pi-h">
        <h2 id="pi-h">{t('بياناتك الشخصية')}</h2>
        <div className="field">
          <label htmlFor="full_name">{t('الاسم')}</label>
          <input id="full_name" name="full_name" type="text" maxLength={120} defaultValue={profile.full_name} autoComplete="name" />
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
      </section>
      <section className="panel" aria-labelledby="loc-h">
        <h2 id="loc-h">{t('مكانك')}</h2>
        <div className="field">
          <label htmlFor="city">{t('المحافظة')}</label>
          <input id="city" name="city" type="text" maxLength={80} defaultValue={profile.city ?? ''} />
        </div>
        <div className="field">
          <label htmlFor="area">{t('المنطقة')}</label>
          <input id="area" name="area" type="text" maxLength={80} defaultValue={profile.area ?? ''} />
        </div>
      </section>
      <section className="panel" aria-labelledby="contact-h">
        <h2 id="contact-h">{t('بيانات التواصل')}</h2>
        <p className="hint">{t('الشركات اللي بتقدّم عليها هتتواصل معاك على الرقم ده.')}</p>
        <div className="field">
          <label htmlFor="phone">{t('رقم الموبايل')}</label>
          <input id="phone" type="tel" dir="ltr" value={profile.phone_e164} readOnly aria-readonly="true" />
        </div>
        <div className="field">
          <label htmlFor="email">{t('الإيميل')}</label>
          <input id="email" name="email" type="email" dir="ltr" defaultValue={profile.email ?? ''} autoComplete="email" />
        </div>
      </section>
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
      <div className="form-actions">
        <button className="button" type="submit" disabled={pending}>
          {t('احفظ')}
        </button>
        <Link className="button secondary" href="/me/profile">
          {t('إلغاء')}
        </Link>
      </div>
    </form>
  );
}
