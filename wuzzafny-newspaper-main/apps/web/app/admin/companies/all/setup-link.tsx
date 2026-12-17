'use client';

import { useActionState } from 'react';
import { setupLinkAction, type LinkState } from './actions';
import { useT } from '../../../../lib/i18n/client';

export function SetupLinkForm({ staffId, email }: { staffId: string; email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<LinkState, FormData>(setupLinkAction, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="staff_id" value={staffId} />
      {state.link ? (
        <>
          <label htmlFor={`l-${staffId}`}>{t('اللينك الجديد — ابعته لـ {email} بس', { email })}</label>
          <input
            id={`l-${staffId}`}
            className="link-box"
            type="text"
            readOnly
            dir="ltr"
            value={state.link}
            onFocus={(e) => e.target.select()}
          />
          <p className="hint">{t('انسخه دلوقتي: مش هيظهر تاني.')}</p>
        </>
      ) : (
        <button className="button secondary" type="submit" disabled={pending}>
          {t('لينك باسورد جديد لصاحب الحساب')}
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
