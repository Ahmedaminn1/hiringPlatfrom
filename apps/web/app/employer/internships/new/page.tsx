import Link from 'next/link';
import { unwrapForCompanyPage } from '../../../../lib/company';
import { listMentors, listOpenPrograms } from '../../../../lib/internships';
import { requireStaffToken } from '../../../../lib/staff-session';
import { SetupForm } from './setup-form';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('تدريب جديد — وظفني') };
}

const HERE = '/employer/internships/new';

export default async function NewInternship() {
  const { t } = await getLangAndT();
  const token = await requireStaffToken(HERE);
  const programs = unwrapForCompanyPage(await listOpenPrograms(token), HERE);
  const mentors = unwrapForCompanyPage(await listMentors(token), HERE);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href="/employer/internships">{t('← التدريب المدفوع')}</Link>
      </p>
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('تدريب جديد')}</h1>
      <p>{t('التدريب مش وظيفة: ليه مكافأة ومدرب وخطة تعلّم. مايتنشرش غير لما كل البنود تكمل.')}</p>
      {programs.length === 0 ? (
        <section className="state">
          <p>{t('مفيش دفعة بتستقبل تدريبات دلوقتي.')}</p>
        </section>
      ) : (
        <SetupForm programs={programs} mentors={mentors} />
      )}
    </main>
  );
}
