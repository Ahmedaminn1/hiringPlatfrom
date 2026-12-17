import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
// Self-hosted: the font files ship with the app (served from /_next/static), so no request ever goes to a font CDN.
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/aref-ruqaa-ink/700.css';
import Link from 'next/link';
import { cookies } from 'next/headers';
import './globals.css';
import './design.css';
import './newspaper.css';
import { PageTurn } from './page-turn';
import { hasSession } from '../lib/session';
import { myInbox } from '../lib/inbox';
import { dirOf } from '../lib/i18n/lang';
import { LangProvider } from '../lib/i18n/client';
import { getLangAndT } from '../lib/i18n/server';
import { AccountMenu } from './account-menu';
import { LangSwitch } from './lang-switch';
import { NotificationBell } from './notification-bell';
import { ThemeToggle } from './theme-toggle';
import { LogoMark, Wordmark } from './logo';
import { NavLink } from './nav-link';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLangAndT();
  return { title: t('وظفني'), description: t('دوّر على وظيفة وقدّم من موبايلك.') };
}

const THEME_SCRIPT = `(function(){var d=document.documentElement;if(!d.dataset.theme&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)d.dataset.theme='dark';})();`;

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getLangAndT();
  const savedTheme = (await cookies()).get('theme')?.value;
  const theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : undefined;
  const signedIn = await hasSession();
  const inbox = signedIn ? await myInbox() : { offers: 0, interviews: 0, absences: 0, total: 0 };
  const now = new Date();
  const date = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    timeZone: 'Africa/Cairo',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);
  const dateValue = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return (
    <html lang={lang} dir={dirOf(lang)} data-theme={theme} suppressHydrationWarning>
      <head>
        {/* Before first paint: no saved choice means follow the device setting. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <LangProvider lang={lang}>
          <div className="newspaper-sheet" data-newspaper>
            <PageTurn />
            <div className="masthead">
              <time dateTime={dateValue}>{date}</time>
              <span>{lang === 'ar' ? 'جريدة وظفني' : 'Wuzzafny Newspaper'}</span>
              <span>{lang === 'ar' ? 'الطبعة الإلكترونية · القاهرة' : 'Digital edition · Cairo'}</span>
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
                {signedIn ? (
                  <AccountMenu offers={inbox.offers} interviews={inbox.interviews + inbox.absences} />
                ) : (
                  <NavLink href="/login" exact>
                    {t('دخول')}
                  </NavLink>
                )}
                {signedIn ? <NotificationBell initial={inbox} /> : null}
                <LangSwitch lang={lang} />
                <ThemeToggle />
              </nav>
            </header>
            {children}
            <footer className="foot">
              <nav aria-label={t('روابط تانية')}>
                <Link href="/jobs">{t('كل الوظايف')}</Link>
                <Link href="/internships">{t('التدريب المدفوع')}</Link>
                <Link href="/articles">{lang === 'ar' ? 'المقالات' : 'Articles'}</Link>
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
          </div>
        </LangProvider>
      </body>
    </html>
  );
}
