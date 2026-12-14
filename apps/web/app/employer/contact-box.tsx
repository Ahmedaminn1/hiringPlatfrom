'use client';

import { useActionState } from 'react';
import { unlockContactAction, type ContactState } from './actions';
import { useLoc } from '../../lib/i18n/client';

export function ContactBox({ id, unlocked }: { id: string; unlocked: boolean }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<ContactState, FormData>(unlockContactAction, {});
  return (
    <section aria-label={t('بيانات التواصل')}>
      <h2>{t('بيانات التواصل')}</h2>
      {state.phone ? (
        <p role="status">
          {t('الموبايل:')} <span dir="ltr">{state.phone}</span>
          {state.email ? (
            <>
              <br />
              {t('الإيميل:')} <span dir="ltr">{state.email}</span>
            </>
          ) : null}
        </p>
      ) : (
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <p className="hint">{t('فتح البيانات بيتسجل، والمرشح بيشوف إنكم فتحتوها.')}</p>
          {state.error ? (
            <p className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button className="button" type="submit" disabled={pending}>
            {pending ? t('بنفتح…') : unlocked ? t('اعرض بيانات التواصل') : t('افتح بيانات التواصل')}
          </button>
        </form>
      )}
    </section>
  );
}
