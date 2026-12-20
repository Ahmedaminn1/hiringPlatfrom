import { safeAdminNext } from '../../../lib/safe-path';
import { AdminLoginForm } from './login-form';
import { AuthShell } from '../../auth-shell';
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
    <AuthShell title={t('دخول الإدارة')} lead={t('لمشرفي المنصة بس.')}>
      <AdminLoginForm next={next} />
    </AuthShell>
  );
}
