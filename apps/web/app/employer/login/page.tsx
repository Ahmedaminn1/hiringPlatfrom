import Link from 'next/link';
import { safeEmployerNext } from '../../../lib/safe-path';
import { StaffLoginForm } from './login-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('دخول الشركات — وظفني') };
}

export default async function EmployerLogin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const next = safeEmployerNext(sp.next);
  return (
    <main className="auth">
      <h1>{t('دخول الشركات')}</h1>
      {sp.setup === '1' ? (
        <p className="notice" role="status">
          {t('الباسورد اتعمل. ادخل بيه دلوقتي.')}
        </p>
      ) : null}
      <p>{t('ادخل بالإيميل والباسورد بتوعك عشان تتابع وظايفك والمتقدمين.')}</p>
      <StaffLoginForm next={next} />
      <p className="crumb">
        <Link href="/employer/forgot">{t('نسيت الباسورد؟')}</Link>
      </p>
      <p className="crumb">
        {t('لسه مالكش حساب؟')} <Link href="/companies/join">{t('سجّل شركتك')}</Link>
      </p>
    </main>
  );
}
