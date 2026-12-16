'use client';

import { useActionState, useState } from 'react';
import { useT } from '../../../lib/i18n/client';
import { uploadLogoAction, type LogoState } from './actions';

const MAX_BYTES = 1024 * 1024;

export function LogoForm() {
  const t = useT();
  const [state, action, pending] = useActionState<LogoState, FormData>(uploadLogoAction, {});
  const [tooBig, setTooBig] = useState(false);
  return (
    <form action={action} className="form" aria-label={t('رفع الشعار')}>
      <label htmlFor="logo-file">{t('الشعار (PNG أو JPG أو WebP، لحد 1 ميجا)')}</label>
      <input
        id="logo-file"
        className="link-box"
        type="file"
        name="file"
        accept="image/png,image/jpeg,image/webp"
        required
        onChange={(e) => setTooBig((e.target.files?.[0]?.size ?? 0) > MAX_BYTES)}
      />
      {tooBig ? (
        <p className="error" role="alert">
          {t('الصورة أكبر من 1 ميجا.')}
        </p>
      ) : null}
      {state.done ? (
        <p className="notice" role="status">
          {t('الشعار اترفع.')}
        </p>
      ) : null}
      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button className="button" type="submit" disabled={pending || tooBig}>
        {pending ? t('بنرفع…') : t('ارفع الشعار')}
      </button>
    </form>
  );
}
