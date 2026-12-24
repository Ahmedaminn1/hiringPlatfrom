'use client';

import { useActionState, useEffect, useState } from 'react';
import { maskPhone } from '../../lib/phone';
import { login, type LoginState } from './actions';
import { useT } from '../../lib/i18n/client';
import { PhoneInput } from '../phone-input';

const RESEND_AFTER = 60;

/** Another code, once the first has had a minute to arrive. */
function ResendButton({ pending }: { pending: boolean }) {
  const t = useT();
  const [left, setLeft] = useState(RESEND_AFTER);
  useEffect(() => {
    // Counted from the clock: a phone pauses timers while the visitor is in WhatsApp.
    const until = Date.now() + RESEND_AFTER * 1000;
    const timer = setInterval(() => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <button className="button secondary" type="submit" name="intent" value="resend" formNoValidate disabled={pending || left > 0}>
      {left > 0 ? t('ابعت الكود تاني بعد {n} ثانية', { n: left }) : t('ابعت الكود تاني')}
    </button>
  );
}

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
          <PhoneInput
            key={state.typed ?? ''}
            id="phone"
            defaultValue={state.typed}
            defaultCountry={state.cc}
            placeholder="01012345678"
            required
            aria-invalid={state.error ? true : undefined}
            aria-describedby={state.error ? 'login-error' : undefined}
          />
          <p className="hint">{t('هنبعتلك كود على واتساب الرقم ده عشان نتأكد إنه رقمك.')}</p>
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
            {t('بعتنا كود من 6 أرقام على واتساب {phone}.', { phone: '\u2066' + maskPhone(state.phone ?? '') + '\u2069' })}
          </p>
          <p className="hint">{t('ما وصلش؟ اتأكد إن الرقم ده عليه واتساب شغال، وآخر تحديث.')}</p>
          {state.error ? (
            <p className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button className="button" type="submit" name="intent" value="verify" disabled={pending}>
            {pending ? t('بنتأكد…') : t('دخول')}
          </button>
          <ResendButton key={state.sentAt} pending={pending} />
          <button className="button secondary" type="submit" name="intent" value="back" formNoValidate disabled={pending}>
            {t('غير الرقم')}
          </button>
        </>
      )}
    </form>
  );
}
