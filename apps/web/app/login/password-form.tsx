'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginWithPassword, type PasswordLoginState } from './actions';
import { PasswordInput } from '../password-input';

/** The everyday sign-in: email or phone, and the password of the account made the first time. */
export function PasswordForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<PasswordLoginState, FormData>(loginWithPassword, {});
  return (
    <form action={action} className="form" noValidate aria-label="الدخول بالحساب">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="identifier">البريد الإلكتروني أو رقم الهاتف</label>
      <input
        id="identifier"
        name="identifier"
        type="text"
        defaultValue={state.typed}
        autoComplete="username"
        dir="ltr"
        placeholder="name@example.com أو 01012345678"
        required
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? 'pw-error' : undefined}
      />
      <label htmlFor="password">كلمة المرور</label>
      <PasswordInput id="password" name="password" autoComplete="current-password" dir="ltr" required />
      {state.error ? (
        <p id="pw-error" className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}
      </button>
      <p className="hint">
        <Link href={`/login?reset=1&next=${encodeURIComponent(next)}`}>هل نسيت كلمة المرور؟</Link>
      </p>
    </form>
  );
}
