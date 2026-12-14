'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { decideIntern, unlockInternContact } from '../../../../lib/internships';
import { requireStaffToken } from '../../../../lib/staff-session';
import { staffAct, UUID } from '../../employees/staff-act';
import { getT } from '../../../../lib/i18n/server';

export async function internDecisionAction(form: FormData): Promise<void> {
  const internship = String(form.get('internship') ?? '');
  if (!UUID.test(internship)) redirect('/employer/internships');
  const decision = String(form.get('decision') ?? '');
  await staffAct(`/employer/internships/${internship}`, (t) =>
    decideIntern(String(form.get('application') ?? ''), { decision, ...(decision === 'reject' ? { reason_code: 'not_selected' } : {}) }, t),
  );
}

export interface InternContactState {
  phone?: string;
  email?: string | null;
  error?: string;
}

/** Opens an accepted applicant's contact details; the answer is shown in place and the API writes the audit row. */
export async function unlockInternContactAction(_prev: InternContactState, form: FormData): Promise<InternContactState> {
  const t = await getT();
  const internship = String(form.get('internship') ?? '');
  const application = String(form.get('application') ?? '');
  if (!UUID.test(internship) || !UUID.test(application)) return { error: t('مقدرناش نفتح البيانات. جرّب تاني.') };
  const back = `/employer/internships/${internship}`;
  const token = await requireStaffToken(back);
  try {
    const r = await unlockInternContact(application, token);
    if (r.ok) return { phone: r.data.phone_e164, email: r.data.email };
    if (r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(back)}`);
    if (r.problem.status === 403) return { error: t('ينفع تشوف بس، فتح البيانات مش من صلاحياتك.') };
    if (r.problem.status === 409) return { error: t('بيانات التواصل بتتفتح بعد قبول المتقدم.') };
    return { error: t('مقدرناش نفتح البيانات. جرّب تاني.') };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return { error: t('مقدرناش نفتح البيانات. جرّب تاني.') };
  }
}
