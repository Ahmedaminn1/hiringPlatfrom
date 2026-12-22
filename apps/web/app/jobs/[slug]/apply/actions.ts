'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { createApplication, getApplyForm, grantProcessingConsent, type ApplyBody } from '../../../../lib/candidate';
import { ACCESS_COOKIE } from '../../../../lib/session';
import { cookies } from 'next/headers';
import { getT } from '../../../../lib/i18n/server';
import { profileToast, refusalToast, type ToastData } from './reasons';

export interface ApplyState {
  error?: string;
  /** Ids of the questions or requirements to look at again (the API's problem_ids, or what is missing here). */
  fieldIds?: string[];
  /** Why the application did not go through, shown as a notice that stays until it is closed. */
  toast?: ToastData;
}

const say = (message: string): ToastData => ({ key: Date.now(), message });

const KEY = /^[A-Za-z0-9_-]{8,100}$/;

export async function submitApplication(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const t = await getT();
  const slug = String(form.get('slug') ?? '');
  const jobId = String(form.get('job_id') ?? '');
  const key = String(form.get('idempotency_key') ?? '');
  const textVersion = String(form.get('text_version') ?? '');
  const policyVersion = String(form.get('policy_version') ?? '');
  const back = `/jobs/${encodeURIComponent(slug)}/apply`;
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect(`/session/refresh?next=${encodeURIComponent(back)}`);
  const stale = refusalToast({ status: 0, code: 'consent_text_not_current', message_ar: '', problem_ids: [], missing: [] }, t, slug);
  if (!KEY.test(key) || !jobId) return { toast: stale };
  if (form.get('consent') !== 'on') return { toast: say(t('لازم توافق على معالجة بياناتك عشان تقدّم.')), fieldIds: ['consent'] };
  if (form.get('cv_consent') !== 'on')
    return { toast: say(t('لازم توافق صراحةً إن الشركة تشوف سيرتك الذاتية وبيانات ملفك عشان تقدّم.')), fieldIds: ['cv_consent'] };
  if (!textVersion || !policyVersion) return { toast: stale };

  let outcome: 'created' | { toast: ToastData; fieldIds?: string[] };
  try {
    // What the job asks for is read again here, so the answers are built from the questions as they are now, not from the page.
    const f = await getApplyForm(jobId, token);
    if (!f.ok) {
      if (f.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(back)}`);
      return { toast: refusalToast(f.problem, t, slug) };
    }
    if (f.data.missing_profile?.length) return { toast: profileToast(f.data.missing_profile, t, slug) };
    const answers: ApplyBody['answers'] = [];
    const missing: string[] = [];
    for (const q of f.data.questions) {
      const raw = String(form.get(`q_${q.id}`) ?? '').trim();
      if (!raw) {
        if (q.required) missing.push(q.id);
        continue;
      }
      if (q.qtype === 'yes_no') answers.push({ question_id: q.id, answer: raw === 'yes' });
      else answers.push({ question_id: q.id, answer: raw });
    }
    const requirement_answers: ApplyBody['requirement_answers'] = [];
    for (const r of f.data.confirm_requirements) {
      const raw = String(form.get(`r_${r.id}`) ?? '');
      if (raw !== 'yes' && raw !== 'no') missing.push(r.id);
      else requirement_answers.push({ requirement_id: r.id, answer: raw === 'yes' });
    }
    if (missing.length) return { toast: say(t('في أسئلة لسه ما جاوبتش عليها.')), fieldIds: missing };

    // The consent is the candidate's tick on this form, for the version they saw. Granting it again while one is active is harmless.
    const g = await grantProcessingConsent(textVersion, token);
    if (!g.ok) return { toast: refusalToast(g.problem, t, slug) };
    const r = await createApplication(
      {
        job_id: jobId,
        idempotency_key: key,
        consent: { text_version: textVersion, policy_version: policyVersion },
        answers,
        requirement_answers,
      },
      token,
    );
    if (r.ok) outcome = 'created';
    else if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(back)}`);
    else outcome = { toast: refusalToast(r.problem, t, slug), fieldIds: r.problem.problem_ids.length ? r.problem.problem_ids : undefined };
  } catch (e) {
    if (e instanceof ApiError) return { toast: say(t('مقدرناش نوصّل للخدمة دلوقتي. اضغط «ابعت» تاني وهيتبعت مرة واحدة بس.')) };
    throw e;
  }
  if (outcome === 'created') redirect('/me/applications?applied=1');
  return outcome;
}
