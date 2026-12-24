'use client';

import { useActionState } from 'react';
import { saveAccount, type AccountState } from './actions';
import { PasswordInput } from '../../password-input';
import { CATEGORIES, CATEGORY_LABELS } from '../../../lib/job-form';
import { useT } from '../../../lib/i18n/client';

export function AccountForm({
  next,
  name,
  email,
  reset,
  alertsText,
}: {
  next: string;
  name: string;
  email: string;
  reset: boolean;
  alertsText: string | null;
}) {
  const t = useT();
  const [state, action, pending] = useActionState<AccountState, FormData>(saveAccount, {});
  return (
    <form action={action} className="form" noValidate aria-label={reset ? t('باسورد جديد') : t('إنشاء الحساب')}>
      <input type="hidden" name="next" value={next} />
      {reset ? null : <input type="hidden" name="creating" value="1" />}
      <label htmlFor="full_name">{t('الاسم')}</label>
      <input id="full_name" name="full_name" type="text" autoComplete="name" defaultValue={state.typed?.full_name ?? name} required />
      <label htmlFor="email">{t('الإيميل')}</label>
      <input id="email" name="email" type="email" dir="ltr" autoComplete="email" defaultValue={state.typed?.email ?? email} required />
      {reset ? null : (
        <>
          <label htmlFor="field">{t('مجال شغلك')}</label>
          {/* React empties the form after an answer; the key puts the choice back. */}
          <select key={state.typed?.field ?? ''} id="field" name="field" required defaultValue={state.typed?.field ?? ''}>
            <option value="">{t('اختار مجالك')}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(CATEGORY_LABELS[c] ?? c)}
              </option>
            ))}
          </select>
        </>
      )}
      <label htmlFor="new-password">
        {reset ? t('الباسورد الجديد') : t('الباسورد')} {t('(8 حروف على الأقل)')}
      </label>
      <PasswordInput id="new-password" name="password" dir="ltr" autoComplete="new-password" minLength={8} required />
      <label htmlFor="again">{t('اكتب الباسورد تاني')}</label>
      <PasswordInput id="again" name="again" dir="ltr" autoComplete="new-password" minLength={8} required />
      {alertsText ? (
        <>
          <p className="hint">{alertsText}</p>
          <label className="check">
            <input type="checkbox" name="alerts" value="yes" defaultChecked={state.typed?.alerts} />
            <span>{t('ابعتلي وظايف مجالي أول ما تنزل')}</span>
          </label>
        </>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنحفظ…') : reset ? t('احفظ الباسورد') : t('اعمل الحساب')}
      </button>
    </form>
  );
}
