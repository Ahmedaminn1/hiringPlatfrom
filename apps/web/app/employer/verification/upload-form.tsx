'use client';

import { useActionState, useState } from 'react';
import { MAX_DOCUMENT_BYTES } from '../../../lib/documents';
import { uploadDocumentAction, type UploadState } from './actions';
import { useT } from '../../../lib/i18n/client';

export function UploadForm({ docType, label }: { docType: string; label: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<UploadState, FormData>(uploadDocumentAction, {});
  const [tooBig, setTooBig] = useState(false);
  return (
    <form action={action} className="form" aria-label={t('رفع {label}', { label })}>
      <input type="hidden" name="doc_type" value={docType} />
      <label htmlFor={`file-${docType}`}>{t('{label} (PDF أو صورة، لحد 5 ميجا)', { label })}</label>
      <input
        id={`file-${docType}`}
        className="link-box"
        type="file"
        name="file"
        accept="application/pdf,image/jpeg,image/png"
        required
        onChange={(e) => setTooBig((e.target.files?.[0]?.size ?? 0) > MAX_DOCUMENT_BYTES)}
      />
      {tooBig ? (
        <p className="error" role="alert">
          {t('الملف أكبر من 5 ميجا.')}
        </p>
      ) : null}
      {state.done ? (
        <p className="notice" role="status">
          {t('الملف اترفع.')}
        </p>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button secondary" type="submit" disabled={pending || tooBig}>
        {pending ? t('بنرفع…') : t('ارفع {name}', { name: label })}
      </button>
    </form>
  );
}
