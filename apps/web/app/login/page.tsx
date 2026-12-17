import Link from 'next/link';
import { safeNext } from '../../lib/safe-path';
import { LoginForm } from './login-form';
import { PasswordForm } from './password-form';
import styles from './signup-choice.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'دخول — وظفني' };

export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const reset = sp.reset === '1';
  if (reset) {
    return (
      <main className="auth">
        <h1>نسيت كلمة المرور</h1>
        <p>أدخل رقم هاتفك، وسنرسل إليك رمز تحقق لتعيين كلمة مرور جديدة.</p>
        <LoginForm next={next} reset />
      </main>
    );
  }
  const q = `next=${encodeURIComponent(next)}`;
  if (sp.new === '1' && sp.type !== 'candidate') {
    return (
      <main className="auth">
        <h1>ما نوع الحساب الذي تريد إنشاءه؟</h1>
        <p>اختر نوع الحساب المناسب للمتابعة.</p>
        <div className={styles.choices}>
          <Link href={`/login?new=1&type=candidate&${q}`}>
            <strong>أبحث عن عمل</strong>
            <span>تصفّح الوظائف وقدّم عليها وتابع طلباتك.</span>
          </Link>
          <Link href="/companies/join">
            <strong>مؤسسة تبحث عن موظفين</strong>
            <span>سجّل بيانات مؤسستك واحتياجاتك للتوظيف.</span>
          </Link>
        </div>
        <p className="hint">هل لديك حساب؟ <Link href={`/login?${q}`}>تسجيل الدخول</Link></p>
      </main>
    );
  }
  if (sp.new === '1') {
    return (
      <main className="auth">
        <h1>هل هذه زيارتك الأولى؟</h1>
        <p>أدخل رقم هاتفك لنرسل إليك رمز تحقق، ثم أنشئ حسابك ببريدك الإلكتروني وكلمة مرور.</p>
        <LoginForm next={next} />
        <p className="hint">
          هل لديك حساب؟ <Link href={`/login?${q}`}>سجّل الدخول بالبريد الإلكتروني وكلمة المرور</Link>
        </p>
      </main>
    );
  }
  return (
    <main className="auth">
      <h1>دخول</h1>
      <p>سجّل الدخول بالبريد الإلكتروني أو رقم الهاتف وكلمة المرور.</p>
      <PasswordForm next={next} />
      <p className="hint">
        ليس لديك حساب؟ <Link href={`/login?new=1&${q}`}>أنشئ حسابًا</Link>
      </p>
      <p className="hint">حساب مؤسسة؟ <Link href="/employer/login">دخول المؤسسات</Link></p>
    </main>
  );
}
