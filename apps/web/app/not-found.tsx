import Link from 'next/link';
import { getLangAndT } from '../lib/i18n/server';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الصفحة مش موجودة — وظفني') };
}

export default async function NotFound() {
  const { t } = await getLangAndT();
  return (
    <main className="auth">
      <h1>{t('الصفحة دي مش موجودة')}</h1>
      <p>{t('ممكن اللينك يكون غلط، أو الصفحة اتشالت.')}</p>
      <p>
        <Link href="/jobs" className="button">
          {t('شوف الوظايف')}
        </Link>
      </p>
      <p className="crumb">
        <Link href="/">{t('الرئيسية')}</Link>
      </p>
    </main>
  );
}
