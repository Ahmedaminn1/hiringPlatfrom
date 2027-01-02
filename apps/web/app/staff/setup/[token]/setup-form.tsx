'use client';

import { useActionState } from 'react';
import { keepFields } from '../../../../lib/keep-fields';
import { setPassword, type SetupState } from './actions';
import { PasswordInput } from '../../../password-input';
import { useT } from '../../../../lib/i18n/client';

export function SetupForm({ token, save = setPassword }: { token: string; save?: typeof setPassword }) {
  const t = useT();
  const [state, action, pending] = useActionState<SetupState, FormData>(save, {});
  const marked = (field: SetupState['field']) => ({
    'aria-invalid': state.field === field ? true : undefined,
    'aria-describedby': state.field === field ? 'setup-error' : undefined,
  });
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <input type="hidden" name="token" value={token} />
      <label htmlFor="password">{t('الباسورد الجديد')}</label>
      <PasswordInput id="password" name="password" autoComplete="new-password" dir="ltr" required {...marked('password')} />
      <p className="hint">{t('10 حروف على الأقل.')}</p>
      <label htmlFor="confirm">{t('اكتبه تاني')}</label>
      <PasswordInput id="confirm" name="confirm" autoComplete="new-password" dir="ltr" required {...marked('confirm')} />
      {state.error ? (
        <p id="setup-error" className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنحفظ…') : t('احفظ الباسورد')}
      </button>
    </form>
  );
}
