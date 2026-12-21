import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthShell, authLink } from '../../auth-shell';
import { safeEmployerNext } from '../../../lib/safe-path';
import { STAFF_ACCESS_COOKIE, STAFF_REFRESH_COOKIE, staffSessionOver } from '../../../lib/staff-session';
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
  // Already signed in: the sign-in page has nothing to offer (and would show the company menu around it).
  const jar = await cookies();
  const signedIn = Boolean(jar.get(STAFF_ACCESS_COOKIE)?.value || jar.get(STAFF_REFRESH_COOKIE)?.value);
  if (signedIn && sp.new !== '1' && !(await staffSessionOver())) redirect(next);
  return (
    <AuthShell
      tabs={{
        label: t('نوع الحساب'),
        items: [
          { label: t('باحث عن شغل'), href: '/login' },
          { label: t('شركة'), href: '/employer/login', active: true },
        ],
      }}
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
