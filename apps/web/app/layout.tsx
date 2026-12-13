import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
// Self-hosted: the font files ship with the app (served from /_next/static), so no request ever goes to a font CDN.
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import Link from 'next/link';
import './globals.css';
import { internshipsOpen } from '../lib/launch';
import { hasSession } from '../lib/session';
import { LogoMark } from './logo';
import { NavLink } from './nav-link';

export const metadata: Metadata = {
  title: 'وظفني',
  description: 'دوّر على وظيفة وقدّم من موبايلك.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [signedIn, internships] = await Promise.all([hasSession(), internshipsOpen()]);
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="site">
          <nav aria-label="التنقل">
            <Link href="/" className="brand" aria-label="الرئيسية">
              <LogoMark />
              <span className="brand-name" aria-hidden="true">
                وظفني
              </span>
            </Link>
            <NavLink href="/jobs">الوظايف</NavLink>
            {internships ? <NavLink href="/internships">التدريب</NavLink> : null}
            <NavLink href="/me/applications">طلباتي</NavLink>
            <NavLink href="/employer">للشركات</NavLink>
            {signedIn ? null : (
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
            {internships ? <Link href="/internships">التدريب المدفوع</Link> : null}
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
