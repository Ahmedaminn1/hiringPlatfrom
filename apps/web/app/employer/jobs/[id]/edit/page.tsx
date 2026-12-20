import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCompanyJob, unwrapForCompanyPage } from '../../../../../lib/company';
import { jobToValues } from '../../../../../lib/job-form';
import { requireStaffToken } from '../../../../../lib/staff-session';
import { JobForm } from '../../job-form';
import { getLangAndT } from '../../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('تعديل وظيفة — وظفني') };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EDITABLE = ['draft', 'pending_review', 'published', 'paused'];

export default async function EditJob({ params }: { params: Promise<{ id: string }> }) {
  const { t } = await getLangAndT();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const here = `/employer/jobs/${id}/edit`;
  const token = await requireStaffToken(here);
  const job = unwrapForCompanyPage(await getCompanyJob(id, token), here);
  const editable = EDITABLE.includes(job.status);
  return (
    <main className="stitch flex-1 max-w-6xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <p>
        <Link
          className="inline-flex items-center gap-1 min-h-[44px] font-label text-label-md text-light-primary hover:underline"
          href={`/employer/jobs/${id}`}
        >
          {t('← الوظيفة')}
        </Link>
      </p>
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('تعديل: {title}', { title: job.title })}</h1>
      {editable ? (
        <>
          {job.status === 'published' ? <p className="notice">{t('لو غيّرت الشروط أو المرتب، الوظيفة المنشورة بترجع للمراجعة.')}</p> : null}
          <JobForm id={job.id} initial={jobToValues(job)} />
        </>
      ) : (
        <p className="error" role="alert">
          {t('الوظيفة دي مينفعش تتعدل في حالتها دي.')}
        </p>
      )}
    </main>
  );
}
