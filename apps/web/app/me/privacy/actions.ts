'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { CANDIDATE_APPEAL_KINDS, dateLabel } from '../../../lib/labels';
import { createAppeal, requestDeletion } from '../../../lib/privacy';
import { withdrawConsent } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT, getT } from '../../../lib/i18n/server';

export interface PrivacyState {
  done?: string;
  error?: string;
}

const HERE = '/me/privacy';
const NETWORK = msg('مقدرناش نوصّل للخدمة دلوقتي. جرّب تاني.');
const RENEW = `/session/refresh?next=${encodeURIComponent(HERE)}`;

export async function appealAction(_prev: PrivacyState, form: FormData): Promise<PrivacyState> {
  const t = await getT();
  const token = await requireAccessToken(HERE);
  const application_id = String(form.get('application_id') ?? '');
  const kind = String(form.get('kind') ?? '');
  const body = String(form.get('body') ?? '').trim();
  if (!application_id) return { error: t('اختار الطلب.') };
  if (!Object.hasOwn(CANDIDATE_APPEAL_KINDS, kind)) return { error: t('اختار نوع الاعتراض.') };
  if (body.length < 10) return { error: t('اكتب 10 حروف على الأقل.') };
  try {
    const r = await createAppeal({ kind, application_id, body }, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(RENEW);
      return { error: r.problem.message_ar };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t(NETWORK) };
    throw e;
  }
  revalidatePath(HERE);
  return { done: t('الاعتراض اتسجّل. هيترد عليه خلال 5 أيام عمل.') };
}

export async function deletionAction(_prev: PrivacyState, form: FormData): Promise<PrivacyState> {
  const { lang, t } = await getLangAndT();
  const token = await requireAccessToken(HERE);
  if (form.get('confirm') !== 'on') return { error: t('علّم على التأكيد الأول.') };
  try {
    const r = await requestDeletion(token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(RENEW);
      return { error: r.problem.message_ar };
    }
    return { done: t('طلب المسح اتسجّل. هيتنفّذ قبل {date}.', { date: dateLabel(r.data.due_at, { lang, t }) ?? '' }) };
  } catch (e) {
    if (e instanceof ApiError) return { error: t(NETWORK) };
    throw e;
  }
}

/** Withdrawal is final, so it needs the tick. */
export async function withdrawConsentAction(form: FormData): Promise<void> {
  const token = await requireAccessToken(HERE);
  if (form.get('confirm') !== 'on') redirect(`${HERE}?consent=confirm`);
  let outcome = 'withdrawn';
  try {
    const r = await withdrawConsent(String(form.get('id') ?? ''), token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(RENEW);
      outcome = 'failed';
    }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    outcome = 'failed';
  }
  redirect(`${HERE}?consent=${outcome}`);
}
