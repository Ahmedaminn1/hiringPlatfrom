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
  return (
    <main className="auth">
      <h1>دخول</h1>
      <p>ادخل بحسابك عشان تقدّم وتتابع طلباتك.</p>
      <PasswordForm next={next} />
      <section className="panel first-time" aria-labelledby="first">
        <h2 id="first">أول مرة هنا؟</h2>
        <p>اكتب رقم موبايلك مرة واحدة، هنبعتلك كود، وبعدها تعمل حسابك بالإيميل والباسورد.</p>
        <LoginForm next={next} />
      </section>
    </main>
  );
}
