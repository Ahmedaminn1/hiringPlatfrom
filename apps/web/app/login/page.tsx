import Link from 'next/link';
import { safeNext } from '../../lib/safe-path';
import { LoginForm } from './login-form';
import { PasswordForm } from './password-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'دخول — وظفني' };

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const reset = sp.reset === '1';
  if (reset) {
    return (
      <main className="auth">
        <h1>نسيت الباسورد</h1>
        <p>اكتب رقم موبايلك، هنبعتلك كود، وبعدها تحط باسورد جديد.</p>
        <LoginForm next={next} reset />
      </main>
    );
  }
  const q = `next=${encodeURIComponent(next)}`;
  if (sp.new === '1') {
    return (
      <main className="auth">
        <h1>أول مرة هنا؟</h1>
        <p>اكتب رقم موبايلك مرة واحدة، هنبعتلك كود، وبعدها تعمل حسابك بالإيميل والباسورد.</p>
        <LoginForm next={next} />
        <p className="hint">
          عندك حساب؟ <Link href={`/login?${q}`}>ادخل بالإيميل والباسورد</Link>
        </p>
      </main>
    );
  }
  return (
    <main className="auth">
      <h1>دخول</h1>
      <p>ادخل بالإيميل أو الموبايل والباسورد.</p>
      <PasswordForm next={next} />
      <p className="hint">
        لسه معندكش حساب؟ <Link href={`/login?new=1&${q}`}>سجّل برقم موبايلك</Link>
      </p>
    </main>
  );
}
