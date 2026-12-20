'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { askAboutMyOffer, DECLINE_REASONS, respondToMyOffer } from '../../../lib/post-hire';
import { requireAccessToken } from '../../../lib/session';

const HERE = '/me/offers';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Accepts or declines one of the candidate's own offers. The answer comes back on the profile page. */
export async function myOfferAction(form: FormData): Promise<void> {
  const id = String(form.get('offer') ?? '');
  if (!UUID.test(id)) redirect(`${HERE}?offer=problem`);
  const token = await requireAccessToken(HERE);
  const accept = form.get('answer') === 'accept';
  const reason = String(form.get('reason') ?? '');
  let outcome = 'problem';
  try {
    const r = await respondToMyOffer(
      id,
      { accept, ...(!accept && Object.hasOwn(DECLINE_REASONS, reason) ? { decline_reason: reason } : {}) },
      token,
    );
    if (r.ok) outcome = r.data.result;
    else if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  redirect(`${HERE}?offer=${outcome}`);
}

/** A question or change request on an offer that is still open. */
export async function askOfferAction(form: FormData): Promise<void> {
  const id = String(form.get('offer') ?? '');
  const body = String(form.get('question') ?? '').trim();
  if (!UUID.test(id)) redirect(`${HERE}?offer=problem`);
  if (body.length < 3 || body.length > 500) redirect(`${HERE}?offer=question_invalid`);
  const token = await requireAccessToken(HERE);
  let outcome = 'problem';
  try {
    const r = await askAboutMyOffer(id, body, token);
    if (r.ok) outcome = 'asked';
    else if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
    else if (r.problem.status === 409) outcome = 'expired';
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  redirect(`${HERE}?offer=${outcome}`);
}
