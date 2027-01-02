import Link from 'next/link';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الصفحة دي مش من صلاحياتك — وظفني'), robots: { index: false, follow: false } };
}

export default async function NoAccess() {
  const { t } = await getLangAndT();
  return (
    <main className="stitch flex flex-col gap-gutter-md py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('الصفحة دي مش من صلاحياتك')}</h1>
      <p>{t('لو محتاجها في شغلك، اطلبها من صاحب المنصة.')}</p>
      <Link href="/admin" className="button">
        {t('ارجع للرئيسية')}
      </Link>
    </main>
  );
}
