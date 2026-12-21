'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { keepFields } from '../../../lib/keep-fields';
import { JOB_SEARCH } from '../../../lib/labels';
import type { Profile } from '../../../lib/profile';
import { saveProfileAction, type ProfileState } from './actions';
import { useT } from '../../../lib/i18n/client';
import { BTN, BTN_OUT, CARD, ERROR, FIELD, GRID2, H2, INPUT, LABEL, NOTICE, SUB } from './edit-ui';

export function ProfileForm({ profile }: { profile: Profile }) {
  const t = useT();
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfileAction, {});
  return (
    <form action={action} onSubmit={keepFields(action)} className="flex flex-col gap-gutter-lg" noValidate>
      <section className={CARD} aria-labelledby="pi-h">
        <h2 id="pi-h" className={H2}>
          {t('بياناتك الشخصية')}
        </h2>
        <div className={GRID2}>
          <label className={FIELD}>
            <span className={LABEL}>{t('الاسم')}</span>
            <input className={INPUT} name="full_name" type="text" maxLength={120} defaultValue={profile.full_name} autoComplete="name" />
          </label>
          <label className={FIELD}>
            <span className={LABEL}>{t('بتدوّر على شغل؟')}</span>
            <select className={INPUT} name="job_search_status" defaultValue={profile.job_search_status ?? ''}>
              <option value="">{t('اختار')}</option>
              {Object.entries(JOB_SEARCH).map(([code, label]) => (
                <option key={code} value={code}>
                  {t(label)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <section className={CARD} aria-labelledby="loc-h">
        <h2 id="loc-h" className={H2}>
          {t('مكانك')}
        </h2>
        <div className={GRID2}>
          <label className={FIELD}>
            <span className={LABEL}>{t('المحافظة')}</span>
            <input className={INPUT} name="city" type="text" maxLength={80} defaultValue={profile.city ?? ''} />
          </label>
          <label className={FIELD}>
            <span className={LABEL}>{t('المنطقة')}</span>
            <input className={INPUT} name="area" type="text" maxLength={80} defaultValue={profile.area ?? ''} />
          </label>
        </div>
      </section>
      <section className={CARD} aria-labelledby="contact-h">
        <div className="flex flex-col gap-1">
          <h2 id="contact-h" className={H2}>
            {t('بيانات التواصل')}
          </h2>
          <p className={SUB}>{t('الشركات اللي بتقدّم عليها هتتواصل معاك على الرقم ده.')}</p>
        </div>
        <div className={GRID2}>
          <label className={FIELD}>
            <span className={LABEL}>{t('رقم الموبايل')}</span>
            <input
              className={`${INPUT} text-right tabular-nums`}
              type="tel"
              dir="ltr"
              value={profile.phone_e164}
              readOnly
              aria-readonly="true"
            />
          </label>
          <label className={FIELD}>
            <span className={LABEL}>{t('الإيميل')}</span>
            <input
              className={`${INPUT} text-right`}
              name="email"
              type="email"
              dir="ltr"
              defaultValue={profile.email ?? ''}
              autoComplete="email"
            />
          </label>
        </div>
      </section>
      {state.done ? (
        <p className={NOTICE} role="status">
          {t('البيانات اتحفظت.')}
        </p>
      ) : null}
      {state.error ? (
        <p className={ERROR} role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="flex items-center justify-end gap-gutter-sm">
        <Link className={`${BTN_OUT} text-light-primary`} href="/me/profile">
          {t('إلغاء')}
        </Link>
        <button className={`${BTN} px-6`} type="submit" disabled={pending}>
          {t('احفظ')}
        </button>
      </div>
    </form>
  );
}
