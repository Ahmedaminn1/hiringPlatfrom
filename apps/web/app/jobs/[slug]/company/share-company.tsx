'use client';

import { useState } from 'react';
import { useT } from '../../../../lib/i18n/client';
import { MIcon } from '../../../material-icons';

/** Shares the company page: the phone's own share sheet when there is one, otherwise the link is copied. */
export function ShareCompany({ title }: { title: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="cp-share"
      onClick={async () => {
        const url = window.location.href.split('#')[0] ?? window.location.href;
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          }
        } catch {
          /* the person closed the sheet */
        }
      }}
    >
      <MIcon name="share" size={18} />
      {copied ? t('اتنسخ ✓') : t('شارك صفحة الشركة')}
    </button>
  );
}
