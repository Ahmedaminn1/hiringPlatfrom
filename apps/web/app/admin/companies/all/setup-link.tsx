'use client';

import { useActionState } from 'react';
import { SetupLinkResult } from '../../../setup-link-result';
import { setupLinkAction, type LinkState } from './actions';
import { useT } from '../../../../lib/i18n/client';

export function SetupLinkForm({ staffId, email }: { staffId: string; email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<LinkState, FormData>(setupLinkAction, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="staff_id" value={staffId} />
      {state.link ? (
        <SetupLinkResult id={`l-${staffId}`} email={email} link={state.link} emailed={state.emailed === true} renewed />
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
