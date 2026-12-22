import type { Translate } from '../lib/i18n/lang';

/** The company's own pages. Kept without the tracking parameters that sharing from a phone adds. */
const ACCOUNTS = [
  {
    name: 'فيسبوك',
    href: 'https://www.facebook.com/share/1fy1jPtScY/',
    mark: (
      <path
        fill="currentColor"
        d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.8-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.96h-1.52c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z"
      />
    ),
  },
  {
    name: 'إنستجرام',
    href: 'https://www.instagram.com/wuzzafnynow',
    mark: (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="6" />
        <circle cx="12" cy="12" r="4.6" />
        <circle cx="17.6" cy="6.4" r="0.4" />
      </g>
    ),
  },
];

export function SocialLinks({ t }: { t: Translate }) {
  return (
    <div className="foot-social">
      <span>{t('تابعنا')}</span>
      {ACCOUNTS.map((a) => (
        <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {a.mark}
          </svg>
          {t(a.name)}
        </a>
      ))}
    </div>
  );
}
