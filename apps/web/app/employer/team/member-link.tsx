'use client';

import { useActionState } from 'react';
import { SetupLinkResult } from '../../setup-link-result';
import { memberLinkAction, type MemberLinkState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function MemberLink({ id, email }: { id: string; email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<MemberLinkState, FormData>(memberLinkAction, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={id} />
      {state.link ? (
        <SetupLinkResult id={`m-${id}`} email={email} link={state.link} emailed={state.emailed === true} renewed />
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
