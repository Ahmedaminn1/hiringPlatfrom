'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { ABSENCE_RESPONSES, actOnMyInterview, respondToMyAbsence, type AbsenceResponse, type InterviewAction } from '../../../lib/links';
import { requireAccessToken } from '../../../lib/session';

const HERE = '/me/interviews';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KNOWN = new Set([
  'confirm_deadline_passed',
  'slot_passed',
  'interview_not_open',
  'invalid_slot',
  'apology_window_closed',
  'note_too_long',
  'already_answered',
  'response_window_closed',
]);
const text = (form: FormData): string | undefined => {
  const t = String(form.get('text') ?? '')
    .trim()
    .slice(0, 500);
  return t || undefined;
};

/** One answer to an interview from the profile: pick a slot, ask for another time, or decline. The result comes back on the profile. */
export async function myInterviewAction(form: FormData): Promise<void> {
  const id = String(form.get('interview') ?? '');
  const kind = String(form.get('kind') ?? '');
  if (!UUID.test(id)) redirect(`${HERE}?iv=problem`);
  const token = await requireAccessToken(HERE);

  let body: InterviewAction;
  if (kind === 'confirm') {
    const raw = form.get('slot');
    const i = raw === null ? NaN : Number(raw);
    if (!Number.isInteger(i) || i < 0 || i > 5) redirect(`${HERE}?iv=choose_slot`);
    body = { action: 'choose_slot', slot_index: i };
  } else if (kind === 'reschedule') {
    body = { action: 'request_reschedule', suggested_time: text(form) };
  } else if (kind === 'decline' || kind === 'apologize') {
    body = { action: 'cancel', reason: text(form) };
  } else {
    redirect(`${HERE}?iv=problem`);
  }

  let flag = 'problem';
  try {
    const r = await actOnMyInterview(id, body, token);
    if (r.ok) flag = kind;
    else if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
    else flag = KNOWN.has(r.problem.code) ? r.problem.code : 'problem';
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  redirect(`${HERE}?iv=${flag}`);
}

/** The candidate's reply to "you missed the interview". */
export async function myAbsenceAction(form: FormData): Promise<void> {
  const id = String(form.get('absence') ?? '');
  const response = String(form.get('response') ?? '');
  if (!UUID.test(id)) redirect(`${HERE}?iv=problem`);
  if (!(ABSENCE_RESPONSES as readonly string[]).includes(response)) redirect(`${HERE}?iv=choose_response`);
  const token = await requireAccessToken(HERE);
  let flag = 'problem';
  try {
    const note = String(form.get('note') ?? '')
      .trim()
      .slice(0, 500);
    const r = await respondToMyAbsence(id, { response: response as AbsenceResponse, ...(note ? { note } : {}) }, token);
    if (r.ok) flag = 'absence_done';
    else if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
    else flag = KNOWN.has(r.problem.code) ? r.problem.code : 'problem';
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  redirect(`${HERE}?iv=${flag}`);
}
