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
import { AccountMenu } from './account-menu';
import { LogoMark, Wordmark } from './logo';
import { NavLink } from './nav-link';

export const metadata: Metadata = {
  title: 'وظفني',
  description: 'دوّر على وظيفة وقدّم من موبايلك.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const signedIn = await hasSession();
  const inbox = signedIn ? await myInbox() : { offers: 0, interviews: 0, absences: 0, total: 0 };
  return (
    <html lang="ar" dir="rtl">
      <body>
        <div className="masthead" aria-hidden="true">
          <span>العدد الأول · القاهرة</span>
          <span>ملحق الوظايف</span>
          <span>الطبعة: حديثة على الويب</span>
        </div>
        <header className="site">
          <nav aria-label="التنقل">
            <Link href="/" className="brand" aria-label="الرئيسية">
              <Wordmark />
              <LogoMark />
            </Link>
            <NavLink href="/jobs">الوظايف</NavLink>
            <NavLink href="/internships">التدريب</NavLink>
            <NavLink href="/me/applications">طلباتي</NavLink>
            <NavLink href="/employer">للشركات</NavLink>
            {signedIn ? (
              <AccountMenu offers={inbox.offers} interviews={inbox.interviews + inbox.absences} />
            ) : (
              <NavLink href="/login" exact>
                دخول
              </NavLink>
            )}
          </nav>
        </header>
        {children}
        <footer className="foot">
          <nav aria-label="روابط تانية">
            <Link href="/jobs">كل الوظايف</Link>
            <Link href="/internships">التدريب المدفوع</Link>
            <Link href="/me/privacy">خصوصيتي</Link>
            <Link href="/companies/join">سجّل شركتك</Link>
            <Link href="/employer/login">دخول الشركات</Link>
            <Link href="/privacy">سياسة الخصوصية</Link>
            <Link href="/terms">الشروط</Link>
          </nav>
          <p className="foot-brand">
            <LogoMark size={22} />
            <span>وظفني — وظايف متراجعة قبل النشر</span>
          </p>
        </footer>
      </body>
    </html>
  );
}
