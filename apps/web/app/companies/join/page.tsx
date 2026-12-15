import Link from 'next/link';
import { getLangAndT } from '../../../lib/i18n/server';
import { Icon, type IconName } from '../../icons';
import { JoinForm } from './join-form';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('سجّل شركتك — وظفني') };
}

const STEPS: [string, string][] = [
  ['سيب بياناتك', 'املا الفورم تحت، بياخد أقل من دقيقتين.'],
  ['نتواصل ونوثّق الشركة', 'بنكلمك على الموبايل ونراجع بيانات شركتك.'],
  ['انشر وظايفك', 'حسابك يتفتح وتبدأ تستقبل المتقدمين.'],
];

const BENEFITS: [IconName, string, string][] = [
  ['briefcase', 'انشر وظايفك', 'إعلانات وظايف وتدريب تظهر لآلاف الباحثين عن شغل.'],
  ['users', 'استقبل المتقدمين', 'كل المتقدمين في مكان واحد، وانقلهم بين المراحل بسهولة.'],
  ['chat', 'حدّد المقابلات', 'اقترح مواعيد والمرشح يأكد من ملفه.'],
  ['shield', 'شركة موثّقة', 'علامة التوثيق بتزوّد ثقة المرشحين في شركتك.'],
];

export default async function Join() {
  const { t } = await getLangAndT();
  return (
    <main className="join">
      <section className="join-hero">
        <h1>{t('سجّل شركتك')}</h1>
        <p>{t('سيب بياناتك وهنكلمك نعمل حساب للشركة.')}</p>
        <div className="join-actions">
          <a className="button" href="#join-form">
            {t('ابدأ التسجيل')}
          </a>
          <span className="join-login">
            {t('عندك حساب؟')} <Link href="/employer/login">{t('ادخل')}</Link>
          </span>
        </div>
      </section>

      <ol className="join-steps" aria-label={t('خطوات التسجيل')}>
        {STEPS.map(([title, body], i) => (
          <li key={title}>
            <span className="step" aria-hidden="true">
              {i + 1}
            </span>
            <h2>{t(title)}</h2>
            <p>{t(body)}</p>
          </li>
        ))}
      </ol>

      <ul className="join-benefits" aria-label={t('إيه اللي هتاخده')}>
        {BENEFITS.map(([icon, title, body]) => (
          <li key={title}>
            <span className="join-icon" aria-hidden="true">
              <Icon name={icon} />
            </span>
            <h3>{t(title)}</h3>
            <p>{t(body)}</p>
          </li>
        ))}
      </ul>

      <section id="join-form" className="panel join-form-panel" aria-labelledby="join-form-title">
        <h2 id="join-form-title">{t('بيانات الشركة')}</h2>
        <p className="hint">{t('هنتواصل معاك قريبًا على الرقم اللي هتكتبه.')}</p>
        <JoinForm />
      </section>
    </main>
  );
}
