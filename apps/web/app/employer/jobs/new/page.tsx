import Link from 'next/link';
import { requireStaffToken } from '../../../../lib/staff-session';
import { JobForm } from '../job-form';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('وظيفة جديدة — وظفني') };
}

export default async function NewJob() {
  const { t } = await getLangAndT();
  await requireStaffToken('/employer/jobs/new');
  return (
    <main className="job-edit">
      <p className="crumb">
        <Link href="/employer">{t('← كل الوظايف')}</Link>
      </p>
      <h1>{t('وظيفة جديدة')}</h1>
      <p>{t('الوظيفة بتتحفظ مسودة. بعد كده تبعتها للمراجعة قبل ما تتنشر.')}</p>
      <JobForm initial={{ shift: 'none', salary_basis: 'net', salary_structure: 'fixed', shortlist_size: '5' }} />
    </main>
  );
}
