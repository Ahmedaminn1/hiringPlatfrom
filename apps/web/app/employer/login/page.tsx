import Link from 'next/link';
import { AuthShell, authLink } from '../../auth-shell';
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
    <AuthShell
      title={t('دخول الشركات')}
      lead={t('ادخل بالإيميل والباسورد بتوعك عشان تتابع وظايفك والمتقدمين.')}
      below={
        <>
          <Link className={authLink} href="/employer/forgot">
            {t('نسيت الباسورد؟')}
          </Link>
          <p>
            {t('لسه مالكش حساب؟')}{' '}
            <Link className={authLink} href="/companies/join">
              {t('سجّل شركتك')}
            </Link>
          </p>
        </>
      }
    >
      {sp.setup === '1' ? (
        <p
          className="rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md font-label text-label-md"
          role="status"
        >
          {t('الباسورد اتعمل. ادخل بيه دلوقتي.')}
        </p>
      ) : null}
      <StaffLoginForm next={next} />
    </AuthShell>
  );
}
