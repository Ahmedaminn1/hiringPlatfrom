import { safeAdminNext } from '../../../lib/safe-path';
import { AdminLoginForm } from './login-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('دخول الإدارة — وظفني'), robots: { index: false, follow: false } };
}

export default async function AdminLogin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const next = safeAdminNext((await searchParams).next);
  return (
    <main className="auth">
      <h1>{t('دخول الإدارة')}</h1>
      <p>{t('لمشرفي المنصة بس.')}</p>
      <AdminLoginForm next={next} />
    </main>
  );
}
