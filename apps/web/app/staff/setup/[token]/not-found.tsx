import { getLangAndT } from '../../../../lib/i18n/server';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('اللينك مش شغال — وظفني'), robots: { index: false, follow: false } };
}

export default async function SetupLinkNotFound() {
  const { t } = await getLangAndT();
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('اللينك ده مش صحيح')}</h1>
      <p>{t('اتأكد إنك فتحت اللينك كله، أو اطلب لينك جديد من مسؤول المنصة.')}</p>
    </main>
  );
}
