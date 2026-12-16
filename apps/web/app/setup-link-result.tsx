'use client';

import { useT } from '../lib/i18n/client';

/** A new password link: when the email went out, the link stays folded away as a fallback. */
export function SetupLinkResult({
  id,
  email,
  link,
  emailed,
  renewed,
}: {
  id: string;
  email: string;
  link: string;
  emailed: boolean;
  /** A replacement for an earlier link. */
  renewed?: boolean;
}) {
  const t = useT();
  const label = t(renewed ? 'اللينك الجديد — ابعته لـ {email} بس' : 'لينك عمل الباسورد — ابعته لـ {email} بس', { email });
  const box = <input id={id} className="link-box" type="text" readOnly dir="ltr" value={link} onFocus={(e) => e.target.select()} />;
  if (!emailed)
    return (
      <>
        <label htmlFor={id}>{label}</label>
        {box}
      </>
    );
  return (
    <>
      <p className="sent-mail" role="status">
        <span aria-hidden="true">✉️</span> {t('بعتنا لينك عمل الباسورد على {email}.', { email })}
      </p>
      <p className="hint">{t('لو مش لاقيه، يبص في الـ Spam.')}</p>
      <details className="link-fallback">
        <summary>{t('الإيميل موصلش؟ انسخ اللينك')}</summary>
        <label htmlFor={id}>{label}</label>
        {box}
      </details>
    </>
  );
}
