import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';
import Link from 'next/link';
import { AuthShell, authLink } from '../../auth-shell';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('نسيت الباسورد — وظفني') };
}

// There is no email service, so nothing is sent from here: a person who already has the right makes the one-time link.
export default function Forgot() {
  return (
    <AuthShell
      title={msg('نسيت الباسورد')}
      lead={msg('بنرجّعلك حسابك بلينك جديد تعمل منه باسورد. اللينك بيشتغل مرة واحدة لمدة 72 ساعة.')}
      below={
        <Link className={authLink} href="/employer/login">
          {msg('← رجوع للدخول')}
        </Link>
      }
    >
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="font-title text-title-md text-light-on-surface">{msg('مسؤول توظيف أو مدير قسم')}</h2>
        <p className="text-body-md text-light-on-surface-variant">
          {msg('اطلب من صاحب الشركة يفتح صفحة «الفريق والصلاحيات» ويدوس «لينك باسورد جديد» جنب اسمك.')}
        </p>
      </div>
      <div className="flex flex-col gap-gutter-xs border-t border-light-outline-variant pt-gutter-md">
        <h2 className="font-title text-title-md text-light-on-surface">{msg('صاحب الشركة')}</h2>
        <p className="text-body-md text-light-on-surface-variant">
          {msg('تواصل مع إدارة وظفني، وهتبعتلك لينك جديد بعد ما تتأكد من هويتك.')}
        </p>
      </div>
    </AuthShell>
  );
}
