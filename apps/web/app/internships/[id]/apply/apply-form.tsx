'use client';

import { useActionState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trackPixel } from '../../../meta-pixel';
import { keepFields } from '../../../../lib/keep-fields';
import { applyAction, type ApplyState } from './actions';
import { useT } from '../../../../lib/i18n/client';

export function ApplyForm({ id }: { id: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<ApplyState, FormData>(applyAction, {});
  const router = useRouter();
  useEffect(() => {
    if (!state.sent) return;
    trackPixel('SubmitApplication');
    router.push('/me/internships?applied=1');
  }, [state.sent, router]);
  if (state.sent)
    return (
      <p className="notice" role="status">
        <Link href="/me/internships?applied=1">{t('طلباتي')}</Link>
      </p>
    );
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <input type="hidden" name="id" value={id} />
      <label htmlFor="motivation">{t('ليه المجال ده؟ (سطرين)')}</label>
      <textarea id="motivation" name="motivation" aria-required="true" rows={3} maxLength={600} />
      <label htmlFor="answer">{t('إجابة مهمة الدخول')}</label>
      <textarea id="answer" name="answer" aria-required="true" rows={6} maxLength={4000} />
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {t('ابعت طلب التدريب')}
      </button>
    </form>
  );
}
