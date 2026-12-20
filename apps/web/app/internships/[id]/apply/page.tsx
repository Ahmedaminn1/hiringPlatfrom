import Link from 'next/link';
import { requireAccessToken } from '../../../../lib/session';
import { ApplyForm } from './apply-form';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('التقديم على تدريب — وظفني'), robots: { index: false, follow: false } };
}

export default async function ApplyInternship({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getLangAndT();
  const { id } = await params;
  await requireAccessToken(`/internships/${encodeURIComponent(id)}/apply`);
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <p>
        <Link href="/internships">{t('← التدريب المدفوع')}</Link>
      </p>
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('قدّم على التدريب')}</h1>
      <p>{t('مش محتاج خبرة سابقة. الفرز بمهمة الدخول.')}</p>
      <ApplyForm id={id} />
    </main>
  );
}
