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
    <main className="stitch flex-1 max-w-6xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <p>
        <Link
          className="inline-flex items-center gap-1 min-h-[44px] font-label text-label-md text-light-primary hover:underline"
          href="/employer"
        >
          {t('← كل الوظايف')}
        </Link>
      </p>
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('وظيفة جديدة')}</h1>
      <p className="text-body-md text-light-on-surface-variant">
        {t('الوظيفة بتتحفظ مسودة. لما تخلصها دوس «انشر الوظيفة» وتظهر للمتقدمين.')}
      </p>
      <JobForm initial={{ shift: 'none', salary_basis: 'net', salary_structure: 'fixed', shortlist_size: '5' }} />
    </main>
  );
}
