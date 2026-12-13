'use client';

import { useActionState } from 'react';
import { unlockInternContactAction, type InternContactState } from './actions';

/** Phone and email of an accepted applicant. Opening them is logged and the applicant can see that. */
export function InternContactBox({ internship, application }: { internship: string; application: string }) {
  const [state, action, pending] = useActionState<InternContactState, FormData>(unlockInternContactAction, {});
  return (
    <section aria-label="بيانات التواصل">
      <h3>بيانات التواصل</h3>
      {state.phone ? (
        <p role="status">
          الموبايل: <span dir="ltr">{state.phone}</span>
          {state.email ? (
            <>
              <br />
              الإيميل: <span dir="ltr">{state.email}</span>
            </>
          ) : null}
        </p>
      ) : (
        <form action={action}>
          <input type="hidden" name="internship" value={internship} />
          <input type="hidden" name="application" value={application} />
          <p className="hint">فتح البيانات بيتسجل، والمتدرب بيشوف إنكم فتحتوها.</p>
          {state.error ? (
            <p className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          <button className="button secondary" type="submit" disabled={pending}>
            {pending ? 'بنفتح…' : 'اعرض بيانات التواصل'}
          </button>
        </form>
      )}
    </section>
  );
}
