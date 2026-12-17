'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { NewspaperNav } from '../features/home/newspaper-nav';
import styles from '../features/home/home.module.css';

export function SharedHeader({ children, signedIn, offers, interviews }: { children: ReactNode; signedIn: boolean; offers: number; interviews: number }) {
  const home = usePathname() === '/';
  if (home) return children;
  return <div className={styles.sitePaper} data-newspaper>
    <div className={styles.edition}><span>جريدة الوظائف</span><span>فرص جديدة · كل يوم</span><span>القاهرة · مصر</span></div>
    <div className={styles.mast}>
      <div className={styles.mastNote}>وظائف مُراجَعة<br /><strong>قبل النشر</strong></div>
      <Link href="/" className={styles.mastLogo} aria-label="وظفني - الرئيسية"><span /><small>جريدة فرص الشغل في مصر</small></Link>
      <div className={styles.mastNote}>قدّم بسهولة<br /><strong>وتابع طلبك</strong></div>
    </div>
    <NewspaperNav signedIn={signedIn} offers={offers} interviews={interviews} />
    <div className={styles.siteContent}>{children}</div>
  </div>;
}
