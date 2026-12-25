import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
// Self-hosted: the font files ship with the app (served from /_next/static), so no request ever goes to a font CDN.
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import Link from 'next/link';
import { cookies } from 'next/headers';
import './globals.css';
import './design.css';
import './theme.css';
import './stitch.css';
import './pro.css';
import './look.css';
import { accessTokenOrNull, hasSession } from '../lib/session';
import { getMyPhoto } from '../lib/photo';
import { getProfile } from '../lib/profile';
import { myInbox } from '../lib/inbox';
import { dirOf } from '../lib/i18n/lang';
import { LangProvider } from '../lib/i18n/client';
import { getLangAndT } from '../lib/i18n/server';
import { AccountMenu } from './account-menu';
import { LangSwitch } from './lang-switch';
import { NotificationBell } from './notification-bell';
import { ThemeToggle } from './theme-toggle';
import { AutoDir } from './auto-dir';
import { SelectHoverClose } from './select-hover-close';
import { EnterGuard } from './enter-guard';
import { GoogleTag } from './google-tag';
import { MetaPixel } from './meta-pixel';
import { LogoMark, Wordmark } from './logo';
import { SocialLinks } from './social-links';
import { NavLink } from './nav-link';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLangAndT();
  return { title: t('وظفني'), description: t('دور على وظيفة وقدم من موبايلك.') };
}

const THEME_SCRIPT = `(function(){var d=document.documentElement;if(!d.dataset.theme&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)d.dataset.theme='dark';})();`;

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang, t } = await getLangAndT();
  const savedTheme = (await cookies()).get('theme')?.value;
  const theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : undefined;
  const signedIn = await hasSession();
  const photoToken = signedIn ? await accessTokenOrNull() : undefined;
  // Asked together, so a signed-in page does not wait for one call after another.
  const [inbox, photo, completeness] = await Promise.all([
    signedIn ? myInbox() : { offers: 0, interviews: 0, absences: 0, updates: 0, total: 0 },
    photoToken ? getMyPhoto(photoToken).catch(() => null) : null,
    photoToken
      ? getProfile(photoToken).then(
          (r) => (r.ok ? r.data.completeness_pct : null),
          () => null,
        )
      : null,
  ]);
  const hasPhoto = photo?.ok ? photo.data.has_photo : false;
  const sections: [string, string][] = [
    ['/jobs', t('الوظايف')],
    ['/cv', t('سيب الـ CV')],
    ['/internships', t('التدريب')],
    ['/salaries', t('رواتب السوق')],
  ];
  return (
    <html lang={lang} dir={dirOf(lang)} data-theme={theme} suppressHydrationWarning>
      <head>
        {/* Before first paint: no saved choice means follow the device setting. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <AutoDir />
        <SelectHoverClose />
        <EnterGuard />
        <MetaPixel />
        <GoogleTag />
        <LangProvider lang={lang}>
          <div className="masthead" aria-hidden="true">
            <span>{t('العدد الأول · القاهرة')}</span>
            <span>{t('ملحق الوظايف')}</span>
            <span>{t('الطبعة: حديثة على الويب')}</span>
          </div>
          <div className="stitch stitch-wrap">
            <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
              <div className="max-w-7xl mx-auto px-4 sm:px-page-margin py-3 flex items-center justify-between gap-gutter-sm sm:gap-gutter-lg">
                <Link href="/" className="flex items-center gap-gutter-sm px-1 min-w-0 min-h-[44px]" aria-label={t('الرئيسية')}>
                  <LogoMark />
                  <Wordmark />
                </Link>
                <nav aria-label={t('التنقل')} className="site-main-nav hidden md:flex items-center gap-gutter-lg">
                  {sections.map(([href, label]) => (
                    <NavLink key={href} stitch href={href}>
                      {label}
                    </NavLink>
                  ))}
                  <NavLink stitch href="/me/applications">
                    {t('طلباتي')}
                  </NavLink>
                </nav>
                <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
                  <span className="inline-flex">
                    <ThemeToggle />
                  </span>
                  <LangSwitch lang={lang} />
                  {signedIn ? null : (
                    <Link
                      href="/companies/join"
                      className="visitor-cta hidden sm:inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 min-h-[44px] rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      {t('سجل شركتك')}
                    </Link>
                  )}
                  {signedIn ? (
                    <AccountMenu
                      photo={hasPhoto}
                      completeness={completeness}
                      offers={inbox.offers}
                      interviews={inbox.interviews + inbox.absences}
                    />
                  ) : (
                    <Link
                      href="/login"
                      className="visitor-cta inline-flex items-center justify-center gap-gutter-sm px-gutter-md sm:px-gutter-lg py-2 sm:py-2.5 min-h-[44px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
                    >
                      {t('دخول')}
                    </Link>
                  )}
                  {signedIn ? <NotificationBell initial={inbox} /> : null}
                </div>
              </div>
            </header>
            {/* A phone has no room for these in the bar, so they get a line of their own that scrolls away with the page. */}
            <nav aria-label={t('أقسام الموقع')} className="site-main-nav phone-nav">
              {sections.map(([href, label]) => (
                <NavLink key={href} href={href}>
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
          {children}
          <footer className="foot">
            <div className="foot-grid">
              <div className="foot-about">
                <p className="foot-brand">
                  <LogoMark size={40} />
                  <span>{t('وظفني — وظايف متراجعة قبل النشر')}</span>
                </p>
                <SocialLinks t={t} />
              </div>
              <nav aria-label={t('روابط تانية')} className="foot-cols">
                <div>
                  <p>{t('بتدور على شغل')}</p>
                  <Link href="/jobs">{t('كل الوظايف')}</Link>
                  <Link href="/internships">{t('التدريب المدفوع')}</Link>
                  <Link href="/salaries">{t('رواتب السوق')}</Link>
                  <Link href="/cv">{t('سيب الـ CV عندنا')}</Link>
                  <Link href="/me/applications">{t('طلباتي')}</Link>
                </div>
                <div>
                  <p>{t('للشركات')}</p>
                  <Link href="/companies/join">{t('سجل شركتك')}</Link>
                  <Link href="/employer/login">{t('دخول الشركات')}</Link>
                </div>
                <div>
                  <p>{t('الخصوصية والشروط')}</p>
                  <Link href="/me/privacy">{t('خصوصيتي')}</Link>
                  <Link href="/privacy">{t('سياسة الخصوصية')}</Link>
                  <Link href="/terms">{t('الشروط')}</Link>
                </div>
              </nav>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
