import Link from 'next/link';
import { getLangAndT } from '../../../lib/i18n/server';
import { MIcon } from '../../material-icons';
import { JoinForm } from './join-form';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('سجّل شركتك — وظفني') };
}

const TILES: ['bolt' | 'groups' | 'verified', string, string][] = [
  ['bolt', 'انشر وظايفك', 'إعلانات وظايف وتدريب تظهر لآلاف الباحثين عن شغل.'],
  ['groups', 'استقبل المتقدمين', 'كل المتقدمين في مكان واحد، وانقلهم بين المراحل بسهولة.'],
  ['verified', 'شركة موثّقة', 'علامة التوثيق بتزوّد ثقة المرشحين في شركتك.'],
];

export default async function Join() {
  const { t } = await getLangAndT();
  return (
    <main className="stitch">
      <section className="relative overflow-hidden bg-light-primary text-light-on-primary py-12">
        <svg
          className="pointer-events-none absolute top-0 left-0 w-96 h-full opacity-20"
          viewBox="0 0 360 260"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="200" r="160" stroke="#6CF8BB" strokeWidth="26" />
          <circle cx="260" cy="40" r="60" fill="#92D5DA" />
        </svg>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-page-margin text-center flex flex-col items-center gap-gutter-md">
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-primary">{t('سجّل شركتك على وظفني')}</h1>
          <p className="font-body text-body-lg text-light-on-primary max-w-prose">{t('سيب بياناتك وهنكلمك نعمل حساب للشركة.')}</p>
          <p className="font-body text-body-md text-light-on-primary-container">
            {t('عندك حساب؟')}{' '}
            <Link href="/employer/login" className="font-label text-light-secondary-container hover:underline">
              {t('ادخل')}
            </Link>
          </p>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-4 sm:px-page-margin py-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-gutter-xl items-start">
        <div className="flex flex-col gap-gutter-md lg:order-2">
          {TILES.map(([icon, title, body]) => (
            <div
              key={title}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs"
            >
              <MIcon name={icon} size={22} className="text-light-secondary" />
              <h2 className="font-title text-title-md text-light-on-surface">{t(title)}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{t(body)}</p>
            </div>
          ))}
        </div>
        <section
          id="join-form"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
          aria-labelledby="join-form-title"
        >
          <h2 id="join-form-title" className="font-headline text-headline-md text-light-on-surface">
            {t('بيانات الشركة')}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('هنتواصل معاك قريبًا على الرقم اللي هتكتبه.')}</p>
          <JoinForm />
        </section>
      </section>
    </main>
  );
}
