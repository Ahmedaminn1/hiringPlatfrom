import Link from 'next/link';
import { requireAccessToken } from '../../../../lib/session';
import { ReportForm } from './report-form';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بلاغ عن وظيفة — وظفني'), robots: { index: false, follow: false } };
}

export default async function Report({ params }: { params: Promise<{ slug: string }> }) {
  const { t } = await getLangAndT();
  const { slug } = await params;
  await requireAccessToken(`/jobs/${encodeURIComponent(slug)}/report`);
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('بلاغ عن الوظيفة')}</h1>
      <p>
        <Link href={`/jobs/${encodeURIComponent(slug)}`}>{t('ارجع للوظيفة')}</Link>
      </p>
      <ReportForm slug={slug} />
    </main>
  );
}
