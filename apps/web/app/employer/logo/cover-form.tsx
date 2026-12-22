'use client';

import { useActionState, useState } from 'react';
import { useT } from '../../../lib/i18n/client';
import { uploadCoverAction, type LogoState } from './actions';

const MAX_BYTES = 2 * 1024 * 1024;

export function CoverForm() {
  const t = useT();
  const [state, action, pending] = useActionState<LogoState, FormData>(uploadCoverAction, {});
  const [tooBig, setTooBig] = useState(false);
  return (
    <form action={action} className="form" aria-label={t('رفع الغلاف')}>
      <label htmlFor="cover-file">{t('الغلاف (PNG أو JPG أو WebP، لحد 2 ميجا)')}</label>
      <input
        id="cover-file"
        className="link-box"
        type="file"
        name="file"
        accept="image/png,image/jpeg,image/webp"
        required
        onChange={(e) => setTooBig((e.target.files?.[0]?.size ?? 0) > MAX_BYTES)}
      />
      {tooBig ? (
        <p className="error" role="alert">
          {t('الصورة أكبر من 2 ميجا.')}
        </p>
      ) : null}
      {state.done ? (
        <p className="notice" role="status">
          {t('الغلاف اترفع.')}
        </p>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending || tooBig}>
        {pending ? t('بنرفع…') : t('ارفع الغلاف')}
      </button>
    </form>
  );
}
