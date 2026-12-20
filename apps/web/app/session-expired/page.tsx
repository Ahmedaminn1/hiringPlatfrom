import Link from 'next/link';
import { AuthShell } from '../auth-shell';
import { getLangAndT } from '../../lib/i18n/server';
import { safeAdminNext, safeEmployerNext } from '../../lib/safe-path';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الجلسة خلصت — وظفني') };
}

export default async function SessionExpired({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const admin = sp.role === 'admin';
  const next = admin ? safeAdminNext(sp.next) : safeEmployerNext(sp.next);
  const login = `${admin ? '/admin/login' : '/employer/login'}?next=${encodeURIComponent(next)}`;
  return (
    <AuthShell title={t('الجلسة خلصت')} lead={t('عشان أمان حسابك بنقفل الجلسة بعد 45 دقيقة. سجّل دخولك تاني وكمّل من مكانك.')}>
      <Link
        href={login}
        className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
      >
        {t('سجّل دخول تاني')}
      </Link>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg rounded-md border border-light-outline-variant text-light-on-surface font-label text-label-lg"
      >
        {t('الرئيسية')}
      </Link>
    </AuthShell>
  );
}
