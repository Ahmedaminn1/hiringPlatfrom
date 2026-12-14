'use client';

import { useActionState } from 'react';
import { maskPhone } from '../../lib/phone';
import { login, type LoginState } from './actions';
import { useT } from '../../lib/i18n/client';

export function LoginForm({ next, reset }: { next: string; reset?: boolean }) {
  const t = useT();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { step: 'phone' });
  return (
    <form action={action} className="form" noValidate>
      <input type="hidden" name="next" value={next} />
      {reset ? <input type="hidden" name="reset" value="1" /> : null}
      {state.step === 'phone' ? (
        <>
          <label htmlFor="phone">{t('رقم الموبايل')}</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={state.typed}
            inputMode="numeric"
            autoComplete="tel-national"
            dir="ltr"
            placeholder="01012345678"
            required
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? 'login-error' : undefined}
          />
          <p className="hint">{t('هنبعتلك كود على الرقم ده عشان نتأكد إنه رقمك.')}</p>
          {state.error ? (
            <p id="login-error" className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button className="button" type="submit" name="intent" value="send" disabled={pending}>
            {pending ? t('بنبعت الكود…') : t('ابعتلي الكود')}
          </button>
        </>
      ) : (
        <>
          <input type="hidden" name="phone" value={state.phone} />
          <label htmlFor="code">{t('كود التحقق')}</label>
          <input
            id="code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            maxLength={6}
            placeholder="123456"
            required
            aria-invalid={state.error ? true : undefined}
            aria-describedby="code-hint"
          />
          <p id="code-hint" className="hint">
            {t('بعتنا كود من 6 أرقام على {phone}.', { phone: '\u2066' + maskPhone(state.phone ?? '') + '\u2069' })}
          </p>
          {state.error ? (
            <p className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button className="button" type="submit" name="intent" value="verify" disabled={pending}>
            {pending ? t('بنتأكد…') : t('دخول')}
          </button>
          <button className="button secondary" type="submit" name="intent" value="back" formNoValidate disabled={pending}>
            {t('غيّر الرقم')}
          </button>
        </>
      )}
    </form>
  );
}
