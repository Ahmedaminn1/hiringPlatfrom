'use client';

import { useActionState } from 'react';
import { keepFields } from '../../../lib/keep-fields';
import { signInAdmin, type AdminLoginState } from './actions';
import { PasswordInput } from '../../password-input';
import { useT } from '../../../lib/i18n/client';

export function AdminLoginForm({ next }: { next: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<AdminLoginState, FormData>(signInAdmin, {});
  const invalid = state.error ? true : undefined;
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <input type="hidden" name="next" value={next} />
      <label htmlFor="email">{t('الإيميل')}</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        dir="ltr"
        required
        defaultValue={state.email}
        aria-invalid={invalid}
      />
      <label htmlFor="password">{t('الباسورد')}</label>
      <PasswordInput id="password" name="password" autoComplete="current-password" dir="ltr" required aria-invalid={invalid} />
      {state.needTotp ? (
        <>
          <label htmlFor="totp">{t('كود تطبيق التحقق')}</label>
          <input
            id="totp"
            name="totp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            maxLength={6}
            required
            aria-invalid={invalid}
            aria-describedby={state.error ? 'admin-error' : undefined}
          />
        </>
      ) : null}
      {state.error ? (
        <p id="admin-error" className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button w-full" type="submit" disabled={pending}>
        {pending ? t('بندخّلك…') : t('دخول')}
      </button>
    </form>
  );
}
