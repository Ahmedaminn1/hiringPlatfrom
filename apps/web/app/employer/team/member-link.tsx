'use client';

import { useActionState } from 'react';
import { memberLinkAction, type MemberLinkState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function MemberLink({ id, email }: { id: string; email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<MemberLinkState, FormData>(memberLinkAction, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={id} />
      {state.link ? (
        <>
          <label htmlFor={`m-${id}`}>{t('اللينك الجديد — ابعته لـ {email} بس', { email })}</label>
          <input id={`m-${id}`} className="link-box" type="text" readOnly dir="ltr" value={state.link} onFocus={(e) => e.target.select()} />
          <p className="hint">{t('انسخه دلوقتي: مش هيظهر تاني. بيشتغل مرة واحدة لمدة 72 ساعة.')}</p>
        </>
      ) : (
        <button className="button secondary" type="submit" disabled={pending}>
          {t('لينك باسورد جديد')}
        </button>
      )}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
