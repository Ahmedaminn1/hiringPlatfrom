import Link from 'next/link';
import { AuthShell, authLink } from './auth-shell';
import { getLangAndT } from '../lib/i18n/server';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الصفحة مش موجودة — وظفني') };
}

export default async function NotFound() {
  const { t } = await getLangAndT();
  return (
    <AuthShell
      title={t('الصفحة دي مش موجودة')}
      lead={t('ممكن اللينك يكون غلط، أو الصفحة اتشالت.')}
      below={
        <Link className={authLink} href="/">
          {t('الرئيسية')}
        </Link>
      }
    >
      <Link
        href="/jobs"
        className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
      >
        {t('شوف الوظايف')}
      </Link>
    </AuthShell>
  );
}
