'use client';

import { useActionState, type ReactNode } from 'react';
import { keepFields } from '../../../lib/keep-fields';
import { useT } from '../../../lib/i18n/client';
import { SetupLinkResult } from '../../setup-link-result';
import { addMember, memberLink, type LinkState } from './actions';

export function AddForm({ children }: { children: ReactNode }) {
  const t = useT();
  const [state, action, pending] = useActionState<LinkState, FormData>(addMember, {});
  return (
    <>
      {state.link ? <SetupLinkResult id="new-link" email={state.email ?? ''} link={state.link} emailed={state.emailed ?? false} /> : null}
      {/* A new key after a success empties the boxes for the next person. */}
      <form key={state.link ?? 'new'} action={action} onSubmit={keepFields(action)} className="form">
        <div className="team-who">
          <div>
            <label htmlFor="full_name">{t('اسم الموظف')}</label>
            <input id="full_name" name="full_name" required maxLength={80} autoComplete="off" />
          </div>
          <div>
            <label htmlFor="department">{t('القسم')}</label>
            <input
              id="department"
              name="department"
              maxLength={60}
              autoComplete="off"
              list="departments"
              placeholder={t('مثلا: الموارد البشرية')}
            />
          </div>
          <div>
            <label htmlFor="email">{t('إيميل الشغل')}</label>
            <input id="email" name="email" type="email" required maxLength={254} autoComplete="off" dir="ltr" />
          </div>
        </div>
        {children}
        {state.error ? (
          <p className="error" role="alert">
            {state.error}
          </p>
        ) : null}
        <button className="button" type="submit" disabled={pending}>
          {pending ? t('بنحفظ…') : t('ضيف الموظف')}
        </button>
      </form>
    </>
  );
}

export function NewLink({ id, email }: { id: string; email: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<LinkState, FormData>(memberLink, {});
  return (
    <>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="email" value={email} />
        <button className="button secondary" type="submit" disabled={pending}>
          {t('لينك باسورد جديد')}
        </button>
      </form>
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.link ? <SetupLinkResult id={`link-${id}`} email={email} link={state.link} emailed={state.emailed ?? false} renewed /> : null}
    </>
  );
}
