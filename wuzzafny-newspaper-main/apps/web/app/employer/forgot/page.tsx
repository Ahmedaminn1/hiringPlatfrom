import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';
import Link from 'next/link';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('نسيت الباسورد — وظفني') };
}

// There is no email service, so nothing is sent from here: a person who already has the right makes the one-time link.
export default function Forgot() {
  return (
    <main className="auth">
      <h1>{msg('نسيت الباسورد')}</h1>
      <p>{msg('بنرجّعلك حسابك بلينك جديد تعمل منه باسورد. اللينك بيشتغل مرة واحدة لمدة 72 ساعة.')}</p>
      <section className="panel" aria-labelledby="member">
        <h2 id="member">{msg('مسؤول توظيف أو مدير قسم')}</h2>
        <p>{msg('اطلب من صاحب الشركة يفتح صفحة «الفريق والصلاحيات» ويدوس «لينك باسورد جديد» جنب اسمك.')}</p>
      </section>
      <section className="panel" aria-labelledby="owner">
        <h2 id="owner">{msg('صاحب الشركة')}</h2>
        <p>{msg('تواصل مع إدارة وظفني، وهتبعتلك لينك جديد بعد ما تتأكد من هويتك.')}</p>
      </section>
      <p className="crumb">
        <Link href="/employer/login">{msg('← رجوع للدخول')}</Link>
      </p>
    </main>
  );
}
