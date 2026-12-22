'use client';

import { useState } from 'react';
import { useT } from '../lib/i18n/client';
import { MIcon } from './material-icons';

const WHATSAPP =
  'M12.04 2a9.9 9.9 0 0 0-8.5 15L2 22l5.13-1.5A9.93 9.93 0 1 0 12.04 2zm0 1.8a8.13 8.13 0 1 1-4.3 15.03l-.36-.22-2.87.84.86-2.8-.24-.37A8.13 8.13 0 0 1 12.04 3.8zM8.6 7.3c-.2 0-.5.07-.76.36-.26.28-1 .98-1 2.38s1.02 2.76 1.17 2.95c.14.19 1.97 3.15 4.87 4.29 2.4.95 2.9.76 3.42.71.52-.05 1.68-.69 1.92-1.35.24-.67.24-1.24.17-1.35-.07-.12-.26-.19-.55-.33-.28-.15-1.68-.83-1.94-.92-.26-.1-.45-.15-.64.14-.19.28-.73.92-.9 1.11-.16.19-.33.21-.61.07-.29-.14-1.2-.44-2.29-1.41-.85-.75-1.42-1.69-1.58-1.97-.17-.29-.02-.44.12-.58.13-.13.29-.33.43-.5.14-.16.19-.28.28-.47.1-.19.05-.36-.02-.5-.07-.14-.63-1.55-.88-2.12-.22-.52-.45-.51-.63-.52z';

/** Share a job: WhatsApp (the main channel here), the phone's own share sheet when it has one, and copy the link. The address is read in the browser. */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  const text = () => `${title}\n${url()}`;
  return (
    <div className="flex flex-col gap-gutter-sm" role="group" aria-label={t('مشاركة الوظيفة')}>
      <a
        className="job-action job-action-whatsapp"
        href="#"
        rel="noopener noreferrer"
        target="_blank"
        onClick={(e) => {
          e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(text())}`;
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d={WHATSAPP} />
        </svg>
        <span>{t('شارك على واتساب')}</span>
      </a>
      <button
        type="button"
        className="job-action job-action-copy"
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
        <MIcon name={copied ? 'check' : 'link'} size={18} />
        {copied ? t('اتنسخ') : t('شارك / انسخ اللينك')}
      </button>
      <span className="sr-only" role="status">
        {copied ? t('اتنسخ اللينك') : ''}
      </span>
    </div>
  );
}
