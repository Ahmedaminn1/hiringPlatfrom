import { getLangAndT } from '../../../../lib/i18n/server';

export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('اللينك مش شغال — وظفني'), robots: { index: false, follow: false } };
}

export default async function SetupLinkNotFound() {
  const { t } = await getLangAndT();
  return (
    <main>
      <h1>{t('اللينك ده مش صحيح')}</h1>
      <p>{t('اتأكد إنك فتحت اللينك كله، أو اطلب لينك جديد من مسؤول المنصة.')}</p>
    </main>
  );
}
