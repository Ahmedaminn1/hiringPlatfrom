'use client';

import { useActionState } from 'react';
import { login, type StaffLoginState } from './actions';
import { PasswordInput } from '../../password-input';
import styles from './letter-login.module.css';

export function StaffLoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<StaffLoginState, FormData>(login, {});
  return (
    <form action={action} className={`form ${styles.form}`} noValidate>
      <input type="hidden" name="next" value={next} />
      <label htmlFor="email">من: البريد الإلكتروني</label>
      <input
        id="email"
        name="email"
        type="email"
        defaultValue={state.email}
        placeholder="اكتب بريدك الإلكتروني هنا"
        autoComplete="username"
        dir="ltr"
        required
        aria-invalid={state.error ? true : undefined}
      />
      <label htmlFor="password">كلمة السر</label>
      <PasswordInput
        id="password"
        name="password"

        placeholder="اكتب كلمة السر هنا"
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
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'بندخّلك…' : 'دخول'}
      </button>
    </form>
  );
}
