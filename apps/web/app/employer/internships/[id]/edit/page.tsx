import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { unwrapForCompanyPage } from '../../../../../lib/company';
import { listInternships, listMentors, listOpenPrograms } from '../../../../../lib/internships';
import { requireStaffToken } from '../../../../../lib/staff-session';
import { UUID } from '../../../employees/staff-act';
import { SetupForm } from '../../new/setup-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'تعديل التدريب — وظفني' };

export default async function EditInternship({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const here = `/employer/internships/${id}/edit`;
  const token = await requireStaffToken(here);
  const all = unwrapForCompanyPage(await listInternships(token), here);
  const item = all.find((i) => i.id === id);
  if (!item) notFound();
  // Only a draft can change; once published the terms are a promise to the interns.
  if (item.status !== 'draft') redirect(`/employer/internships/${id}`);
  const programs = unwrapForCompanyPage(await listOpenPrograms(token), here);
  const mentors = unwrapForCompanyPage(await listMentors(token), here);
  return (
    <main>
      <p className="crumb">
        <Link href={`/employer/internships/${id}`}>← {item.title}</Link>
      </p>
      <h1>تعديل التدريب</h1>
      <p>ده لسه مسودة، فتقدر تعدّل أي حاجة. بعد النشر الشروط بتتثبّت.</p>
      <SetupForm programs={programs} mentors={mentors} initial={item} />
    </main>
  );
}
