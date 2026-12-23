'use client';

import { useActionState } from 'react';
import { keepFields } from '../../../../lib/keep-fields';
import { REPORT_REASONS } from '../../../../lib/labels';
import { reportAction, type ReportState } from './actions';
import { useT } from '../../../../lib/i18n/client';

export function ReportForm({ slug }: { slug: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<ReportState, FormData>(reportAction, {});
  if (state.sent)
    return (
      <p className="notice" role="status">
        {t('البلاغ وصل وهنراجعه.')}
      </p>
    );
  return (
    <form action={action} onSubmit={keepFields(action)} className="form" noValidate>
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="reason_code">{t('السبب')}</label>
      <select id="reason_code" name="reason_code" aria-required="true" defaultValue="">
        <option value="">{t('اختار السبب')}</option>
        {Object.entries(REPORT_REASONS).map(([code, label]) => (
          <option key={code} value={code}>
            {t(label)}
          </option>
        ))}
      </select>
      <label htmlFor="body">{t('تفاصيل (اختياري)')}</label>
      <textarea id="body" name="body" rows={4} maxLength={2000} />
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {t('ابعت البلاغ')}
      </button>
    </form>
  );
}
