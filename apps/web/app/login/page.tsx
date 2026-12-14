import Link from 'next/link';
import { safeNext } from '../../lib/safe-path';
import { LoginForm } from './login-form';
import { PasswordForm } from './password-form';
import { getLangAndT } from '../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('دخول — وظفني') };
}

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const reset = sp.reset === '1';
  if (reset) {
    return (
      <main className="auth">
        <h1>{t('نسيت الباسورد')}</h1>
        <p>{t('اكتب رقم موبايلك، هنبعتلك كود، وبعدها تحط باسورد جديد.')}</p>
        <LoginForm next={next} reset />
      </main>
    );
  }
  const q = `next=${encodeURIComponent(next)}`;
  if (sp.new === '1') {
    return (
      <main className="auth">
        <h1>{t('أول مرة هنا؟')}</h1>
        <p>{t('اكتب رقم موبايلك مرة واحدة، هنبعتلك كود، وبعدها تعمل حسابك بالإيميل والباسورد.')}</p>
        <LoginForm next={next} />
        <p className="hint">
          {t('عندك حساب؟')} <Link href={`/login?${q}`}>{t('ادخل بالإيميل والباسورد')}</Link>
        </p>
      </main>
    );
  }
  return (
    <main className="auth">
      <h1>{t('دخول')}</h1>
      <p>{t('ادخل بالإيميل أو الموبايل والباسورد.')}</p>
      <PasswordForm next={next} />
      <p className="hint">
        {t('لسه معندكش حساب؟')} <Link href={`/login?new=1&${q}`}>{t('سجّل برقم موبايلك')}</Link>
      </p>
    </main>
  );
}
