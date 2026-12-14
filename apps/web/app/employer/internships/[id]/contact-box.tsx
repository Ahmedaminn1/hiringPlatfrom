'use client';

import { useActionState } from 'react';
import { unlockInternContactAction, type InternContactState } from './actions';
import { useLoc } from '../../../../lib/i18n/client';

/** Phone and email of an accepted applicant. Opening them is logged and the applicant can see that. */
export function InternContactBox({ internship, application }: { internship: string; application: string }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<InternContactState, FormData>(unlockInternContactAction, {});
  return (
    <section aria-label={t('بيانات التواصل')}>
      <h3>{t('بيانات التواصل')}</h3>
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
          <input type="hidden" name="internship" value={internship} />
          <input type="hidden" name="application" value={application} />
          <p className="hint">{t('فتح البيانات بيتسجل، والمتدرب بيشوف إنكم فتحتوها.')}</p>
          {state.error ? (
            <p className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button className="button secondary" type="submit" disabled={pending}>
            {pending ? t('بنفتح…') : t('اعرض بيانات التواصل')}
          </button>
        </form>
      )}
    </section>
  );
}
