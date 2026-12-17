import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
// Self-hosted: the font files ship with the app (served from /_next/static), so no request ever goes to a font CDN.
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/lalezar/400.css';
import '@fontsource/cairo/900.css';
import '@fontsource/aref-ruqaa-ink/700.css';
import Link from 'next/link';
import Image from 'next/image';
import './globals.css';
import { hasSession } from '../lib/session';
import { myInbox } from '../lib/inbox';
import { SharedHeader } from './shared-header';
import { TypingSound } from './typing-sound';

export const metadata: Metadata = {
  title: 'وظفني',
  description: 'ابحث على وظيفة وقدّم من موبايلك.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const signedIn = await hasSession();
  const inbox = signedIn ? await myInbox() : { offers: 0, interviews: 0, absences: 0, total: 0 };
  return (
    <html lang="ar" dir="rtl">
      <body>
        <TypingSound />
        <SharedHeader signedIn={signedIn} offers={inbox.offers} interviews={inbox.interviews + inbox.absences}>{children}</SharedHeader>
        <footer className="foot">
          <nav aria-label="روابط إضافية">
            <div className="footer-links-main">
            <Link href="/jobs">كل الوظائف</Link>
            <Link href="/internships">التدريب المدفوع</Link>
            <Link href="/articles">المقالات</Link>
            <Link href="/me/privacy">خصوصيتي</Link>
            <Link href="/companies/join">سجّل شركتك</Link>
            <Link href="/employer/login">دخول الشركات</Link>
            </div>
            <div className="footer-links-legal">
            <Link href="/privacy">سياسة الخصوصية</Link>
            <Link href="/terms">الشروط</Link>
            </div>
          </nav>
          <p className="foot-brand">
            <Link href="/" className="footer-logo" aria-label="وظفني - الرئيسية"><Image src="/images/home/wordmark.webp" alt="وظفني" width={180} height={55} /></Link><span>وظائف مُراجَعة قبل النشر</span>
          </p>
        </footer>
      </body>
    </html>
  );
}
