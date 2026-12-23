'use client';

import { useActionState } from 'react';
import { keepFields } from '../../../lib/keep-fields';
import { addEmployeeAction, type AddState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function AddEmployeeForm() {
  const t = useT();
  const [state, action, pending] = useActionState<AddState, FormData>(addEmployeeAction, {});
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <label htmlFor="full_name">{t('اسم الموظف')}</label>
      <input id="full_name" name="full_name" aria-required="true" type="text" maxLength={120} />
      <label htmlFor="job_title">{t('المسمى')}</label>
      <input id="job_title" name="job_title" aria-required="true" type="text" maxLength={120} />
      <label htmlFor="start_date">{t('تاريخ البداية')}</label>
      <input id="start_date" name="start_date" aria-required="true" type="date" dir="ltr" />
      <label htmlFor="probation_months">{t('فترة التجربة')}</label>
      <select id="probation_months" name="probation_months" defaultValue="3">
        <option value="3">{t('3 شهور')}</option>
        <option value="2">{t('شهرين')}</option>
        <option value="1">{t('شهر')}</option>
        <option value="0">{t('من غير تجربة')}</option>
      </select>
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {t('أضف الموظف')}
      </button>
    </form>
  );
}
