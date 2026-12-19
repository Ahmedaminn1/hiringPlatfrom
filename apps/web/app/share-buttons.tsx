'use client';

import { useState } from 'react';
import { useT } from '../lib/i18n/client';
import { MIcon } from './material-icons';

/** Share a job: WhatsApp (the main channel here), the phone's own share sheet when it has one, and copy the link. The address is read in the browser. */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  const text = () => `${title}\n${url()}`;
  return (
    <div className="flex flex-col gap-gutter-sm" role="group" aria-label={t('مشاركة الوظيفة')}>
      <a
        className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:bg-light-surface-container"
        href="#"
        rel="noopener noreferrer"
        target="_blank"
        onClick={(e) => {
          e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(text())}`;
        }}
      >
        <MIcon name="share" size={18} className="text-light-secondary" />
        <span>{t('شارك على واتساب')}</span>
      </a>
      <button
        type="button"
        className="min-h-[44px] font-label text-label-md text-light-on-surface-variant hover:text-light-primary self-center"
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
