'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { loginWithPassword, type PasswordLoginState } from './actions';
import { Icon } from '../icons';
import { useT } from '../../lib/i18n/client';

/** The everyday sign-in: email or phone, and the password of the account made the first time. */
export function PasswordForm({ next }: { next: string }) {
  const t = useT();
  const [shown, setShown] = useState(false);
  const [state, action, pending] = useActionState<PasswordLoginState, FormData>(loginWithPassword, {});
  const field =
    'w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-light-primary';
  return (
    <form action={action} className="flex flex-col gap-gutter-md" noValidate aria-label={t('الدخول بالحساب')}>
      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-gutter-xs">
        <label htmlFor="identifier" className="font-label text-label-md text-light-on-surface">
          {t('الإيميل أو الموبايل')}
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          defaultValue={state.typed}
          autoComplete="username"
          dir="ltr"
          // The mark keeps the number after the word: the field runs left to right, the word does not.
          placeholder={t('name@example.com أو 01012345678').replace('أو ', 'أو \u200e')}
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? 'pw-error' : undefined}
          className={field}
        />
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="font-label text-label-md text-light-on-surface">
            {t('الباسورد')}
          </label>
          <Link
            href={`/login?reset=1&next=${encodeURIComponent(next)}`}
            className="inline-flex items-center min-h-[44px] font-label text-label-sm text-light-primary hover:underline"
          >
            {t('نسيت الباسورد؟')}
          </Link>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={shown ? 'text' : 'password'}
            autoComplete="current-password"
            dir="ltr"
            required
            className={`${field} pr-11`}
          />
          <button
            type="button"
            aria-label={shown ? t('إخفاء') : t('إظهار')}
            aria-pressed={shown}
            onClick={() => setShown((v) => !v)}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-primary"
          >
            <Icon name={shown ? 'eyeoff' : 'eye'} />
          </button>
        </div>
      </div>
      {state.error ? (
        <p id="pw-error" className="font-label text-label-md text-light-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60"
      >
        {pending ? t('بندخلك…') : t('ادخل بحسابك')}
      </button>
    </form>
  );
}
