'use server';

import { msg } from '../../../lib/i18n/lang';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { sendPixelLater } from '../../../lib/pixel-event';
import { createJob, updateJob } from '../../../lib/company';
import { formToValues, parseJobForm, type FormValues } from '../../../lib/job-form';
import { staffAccessTokenOrNull } from '../../../lib/staff-session';
import { getT } from '../../../lib/i18n/server';

export interface JobFormState {
  errors: Record<string, string>;
  formError?: string;
  values?: FormValues;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NETWORK = msg('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.');

/** Create (no id) or update (id) a job. A wrong field is shown next to the field; the API's own refusal in plain Arabic. */
export async function saveJob(_prev: JobFormState, form: FormData): Promise<JobFormState> {
  const t = await getT();
  const id = String(form.get('id') ?? '');
  const values = formToValues(form);
  const back = id ? `/employer/jobs/${id}/edit` : '/employer/jobs/new';
  if (id && !UUID.test(id)) redirect('/employer?problem=failed');
  const token = await staffAccessTokenOrNull();
  if (!token) redirect(`/employer/session/refresh?next=${encodeURIComponent(back)}`);

  const parsed = parseJobForm(values);
  if (!parsed.ok)
    return {
      errors: Object.fromEntries(Object.entries(parsed.errors).map(([k, v]) => [k, t(v)])),
      values,
      formError: t('راجع الحقول اللي متعلم عليها.'),
    };

  let saved: string;
  try {
    const r = id ? await updateJob(id, parsed.body, token) : await createJob(parsed.body, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(back)}`);
      return {
        errors: {},
        values,
        formError: r.problem.status === 403 ? t('ينفع تشوف بس، التعديل مش من صلاحياتك.') : r.problem.message_ar,
      };
    }
    saved = r.data.id;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return { errors: {}, values, formError: t(NETWORK) };
  }
  if (!id) await sendPixelLater('JobPosted');
  redirect(`/employer/jobs/${saved}?${id ? 'saved' : 'created'}=1`);
}
