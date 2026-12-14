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
    <main>
      <h1>{t('بلاغ عن الوظيفة')}</h1>
      <p className="crumb">
        <Link href={`/jobs/${encodeURIComponent(slug)}`}>{t('ارجع للوظيفة')}</Link>
      </p>
      <ReportForm slug={slug} />
    </main>
  );
}
