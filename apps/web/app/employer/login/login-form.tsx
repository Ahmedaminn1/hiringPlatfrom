'use client';

import { useActionState } from 'react';
import { login, type StaffLoginState } from './actions';
import { PasswordInput } from '../../password-input';
import { useT } from '../../../lib/i18n/client';

export function StaffLoginForm({ next }: { next: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<StaffLoginState, FormData>(login, {});
  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="next" value={next} />
      <label htmlFor="email">{t('الإيميل')}</label>
      <input
        id="email"
        name="email"
        type="email"
        defaultValue={state.email}
        autoComplete="username"
        dir="ltr"
        required
        aria-invalid={state.error ? true : undefined}
      />
      <label htmlFor="password">{t('الباسورد')}</label>
      <PasswordInput
        id="password"
        name="password"

        autoComplete="current-password"
        dir="ltr"
        required
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? 'staff-error' : undefined}
      />
      {state.error ? (
        <p id="staff-error" className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button w-full" type="submit" disabled={pending}>
        {pending ? t('بندخّلك…') : t('دخول')}
      </button>
    </form>
  );
}
