'use client';

import { useActionState } from 'react';
import { saveAccount, type AccountState } from './actions';
import { PasswordInput } from '../../password-input';

export function AccountForm({ next, name, email, reset }: { next: string; name: string; email: string; reset: boolean }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(saveAccount, {});
  return (
    <form action={action} className="form" noValidate aria-label={reset ? 'باسورد جديد' : 'إنشاء الحساب'}>
      <input type="hidden" name="next" value={next} />
      <label htmlFor="full_name">الاسم</label>
      <input id="full_name" name="full_name" type="text" autoComplete="name" defaultValue={state.typed?.full_name ?? name} required />
      <label htmlFor="email">الإيميل</label>
      <input id="email" name="email" type="email" dir="ltr" autoComplete="email" defaultValue={state.typed?.email ?? email} required />
      <label htmlFor="new-password">{reset ? 'الباسورد الجديد' : 'الباسورد'} (8 حروف على الأقل)</label>
      <PasswordInput id="new-password" name="password" dir="ltr" autoComplete="new-password" minLength={8} required />
      <label htmlFor="again">اكتب الباسورد تاني</label>
      <PasswordInput id="again" name="again" dir="ltr" autoComplete="new-password" minLength={8} required />
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'بنحفظ…' : reset ? 'احفظ الباسورد' : 'اعمل الحساب'}
      </button>
    </form>
  );
}
