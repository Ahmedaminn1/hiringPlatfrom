import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
// Self-hosted: the font files ship with the app (served from /_next/static), so no request ever goes to a font CDN.
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/lalezar/400.css';
import '@fontsource/aref-ruqaa-ink/700.css';
import Link from 'next/link';
import './globals.css';
import { hasSession } from '../lib/session';
import { myInbox } from '../lib/inbox';
import { dirOf } from '../lib/i18n/lang';
import { LangProvider } from '../lib/i18n/client';
import { getLangAndT } from '../lib/i18n/server';
import { AccountMenu } from './account-menu';
import { LangSwitch } from './lang-switch';
import { LogoMark, Wordmark } from './logo';
import { NavLink } from './nav-link';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLangAndT();
  return { title: t('وظفني'), description: t('دوّر على وظيفة وقدّم من موبايلك.') };
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getLangAndT();
  const signedIn = await hasSession();
  const inbox = signedIn ? await myInbox() : { offers: 0, interviews: 0, absences: 0, total: 0 };
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <body>
        <LangProvider lang={lang}>
          <div className="masthead" aria-hidden="true">
            <span>{t('العدد الأول · القاهرة')}</span>
            <span>{t('ملحق الوظايف')}</span>
            <span>{t('الطبعة: حديثة على الويب')}</span>
          </div>
          <header className="site">
            <nav aria-label={t('التنقل')}>
              <Link href="/" className="brand" aria-label={t('الرئيسية')}>
                <Wordmark />
                <LogoMark />
              </Link>
              <NavLink href="/jobs">{t('الوظايف')}</NavLink>
              <NavLink href="/internships">{t('التدريب')}</NavLink>
              <NavLink href="/me/applications">{t('طلباتي')}</NavLink>
              <NavLink href="/employer">{t('للشركات')}</NavLink>
              {signedIn ? (
                <AccountMenu offers={inbox.offers} interviews={inbox.interviews + inbox.absences} />
              ) : (
                <NavLink href="/login" exact>
                  {t('دخول')}
                </NavLink>
              )}
              <LangSwitch lang={lang} />
            </nav>
          </header>
          {children}
          <footer className="foot">
            <nav aria-label={t('روابط تانية')}>
              <Link href="/jobs">{t('كل الوظايف')}</Link>
              <Link href="/internships">{t('التدريب المدفوع')}</Link>
              <Link href="/me/privacy">{t('خصوصيتي')}</Link>
              <Link href="/companies/join">{t('سجّل شركتك')}</Link>
              <Link href="/employer/login">{t('دخول الشركات')}</Link>
              <Link href="/privacy">{t('سياسة الخصوصية')}</Link>
              <Link href="/terms">{t('الشروط')}</Link>
            </nav>
            <p className="foot-brand">
              <LogoMark size={22} />
              <span>{t('وظفني — وظايف متراجعة قبل النشر')}</span>
            </p>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
