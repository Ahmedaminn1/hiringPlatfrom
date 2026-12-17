'use client';

import { useActionState } from 'react';
import { MAX_DOCUMENT_BYTES } from '../../../lib/documents';
import { uploadAction, type UploadState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function UploadForm({ id, title }: { id: string; title: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadAction, {});
  return (
    <form action={action} className="form" aria-label={t('رفع {title}', { title })}>
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`f-${id}`}>{t('{title} (PDF أو صورة، لحد 5 ميجا)', { title })}</label>
      <input
        id={`f-${id}`}
        className="link-box"
        type="file"
        name="file"
        accept="application/pdf,image/jpeg,image/png"
        required
        onChange={(e) =>
          e.target.setCustomValidity((e.target.files?.[0]?.size ?? 0) > MAX_DOCUMENT_BYTES ? t('الملف أكبر من 5 ميجا.') : '')
        }
      />
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending}>
        {pending ? t('بنرفع…') : t('ارفع')}
      </button>
    </form>
  );
}
