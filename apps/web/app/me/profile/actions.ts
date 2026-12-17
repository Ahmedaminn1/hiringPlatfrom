'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import type { Result } from '../../../lib/candidate';
import { actOnFact, addExperience, correctExperience, updateProfile, type ExperienceInput } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { getT } from '../../../lib/i18n/server';

const HERE = '/me/profile';

export interface ProfileState {
  done?: boolean;
  error?: string;
}

export async function saveProfileAction(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const t = await getT();
  const token = await requireAccessToken(HERE);
  // The API takes only the fields given, and none of them can be emptied.
  const body: Record<string, string> = {};
  for (const k of ['full_name', 'city', 'area', 'email', 'job_search_status']) {
    const v = String(form.get(k) ?? '').trim();
    if (v) body[k] = v;
  }
  if (Object.keys(body).length === 0) return { error: t('اكتب حاجة الأول.') };
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return { error: t('اكتب إيميل صح أو سيبه فاضي.') };
  try {
    const r = await updateProfile(body, token);
    if (r.ok) return { done: true };
    if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
    return { error: r.problem.message_ar };
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نوصّل للخدمة دلوقتي. جرّب تاني.') };
    throw e;
  }
}

export async function factAction(form: FormData): Promise<void> {
  const token = await requireAccessToken(HERE);
  const id = String(form.get('id') ?? '');
  const action = form.get('action') === 'delete' ? 'delete' : 'confirm';
  let r: Result<unknown>;
  try {
    r = await actOnFact(id, action, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${HERE}?problem=1`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
  redirect(r.ok ? HERE : `${HERE}?problem=1`);
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Reads the experience form. Returns null when something is missing or wrong (the page then says so). */
function readExperience(form: FormData): ExperienceInput | null {
  const title = String(form.get('title') ?? '').trim();
  const company = String(form.get('company') ?? '').trim();
  const from = String(form.get('from') ?? '');
  const current = form.get('current') === 'yes';
  const to = current ? null : String(form.get('to') ?? '');
  const description = String(form.get('description') ?? '').trim();
  if (!title || !company || title.length > 120 || company.length > 120 || description.length > 1000) return null;
  if (!MONTH.test(from) || (to !== null && (!MONTH.test(to) || to < from))) return null;
  return { title, company, from, to, ...(description ? { description } : {}) };
}

export async function saveExperienceAction(form: FormData): Promise<void> {
  const token = await requireAccessToken(HERE);
  const value = readExperience(form);
  if (!value) redirect(`${HERE}?exp=invalid#experience`);
  const id = String(form.get('id') ?? '');
  let r: Result<unknown>;
  try {
    r = id ? await correctExperience(id, value, token) : await addExperience(value, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${HERE}?exp=problem#experience`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
  redirect(r.ok ? `${HERE}?exp=saved#experience` : `${HERE}?exp=problem#experience`);
}
