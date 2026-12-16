'use client';

import { useState } from 'react';
import { useT } from '../lib/i18n/client';

/** Share a job: WhatsApp (the main channel here), the phone's own share sheet when it has one, and copy the link. The address is read in the browser. */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  const text = () => `${title}\n${url()}`;
  return (
    <div className="share" role="group" aria-label={t('مشاركة الوظيفة')}>
      <a
        className="share-button wa"
        href="#"
        rel="noopener noreferrer"
        target="_blank"
        onClick={(e) => {
          e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(text())}`;
        }}
      >
        {t('شارك على واتساب')}
      </a>
      <button
        type="button"
        className="share-button"
        onClick={async () => {
          try {
            if (navigator.share) await navigator.share({ title, url: url() });
            else {
              await navigator.clipboard.writeText(url());
              setCopied(true);
              setTimeout(() => setCopied(false), 2500);
            }
          } catch {
            /* the person closed the sheet */
          }
        }}
      >
        {copied ? t('اتنسخ ✓') : t('شارك / انسخ اللينك')}
      </button>
      <span className="sr-only" role="status">
        {copied ? t('اتنسخ اللينك') : ''}
      </span>
    </div>
  );
}
