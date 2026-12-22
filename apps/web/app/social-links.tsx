import type { Translate } from '../lib/i18n/lang';
import { SiteLogo } from './site-logo';

/** The company's own pages. Kept without the tracking parameters that sharing from a phone adds. */
const ACCOUNTS = [
  {
    name: 'فيسبوك',
    href: 'https://www.facebook.com/share/1fy1jPtScY/',
  },
  {
    name: 'إنستجرام',
    href: 'https://www.instagram.com/wuzzafnynow',
  },
];

export function SocialLinks({ t }: { t: Translate }) {
  return (
    <div className="foot-social">
      <span>{t('تابعنا')}</span>
      {ACCOUNTS.map((a) => (
        <a key={a.href} href={a.href} target="_blank" rel="noopener noreferrer">
          <SiteLogo url={a.href} />
          {t(a.name)}
        </a>
      ))}
    </div>
  );
}
