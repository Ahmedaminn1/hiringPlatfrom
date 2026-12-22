'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import type { Result } from '../../../lib/candidate';
import {
  actOnFact,
  addEducation,
  addExperience,
  addLink,
  addProject,
  addSkill,
  correctExperience,
  updateProfile,
  type ExperienceInput,
} from '../../../lib/profile';
import { LINK_SITES, apiSite, normalizeLink } from '../../../lib/profile-links';
import { requireAccessToken } from '../../../lib/session';
import { getT } from '../../../lib/i18n/server';

const HERE = '/me/profile';
const EDIT = '/me/profile/edit';
/** Where a form on the edit page returns to: only these tabs, never an address from the form. */
const TABS = ['general', 'cv', 'experience', 'skills', 'education', 'projects', 'links'];
const tabOf = (form: FormData, fallback: string) => {
  const v = String(form.get('tab') ?? fallback);
  return TABS.includes(v) ? v : fallback;
};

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
  const tab = form.get('tab') ? tabOf(form, 'experience') : null;
  const back = tab ? `${EDIT}?tab=${tab}` : HERE;
  let r: Result<unknown>;
  try {
    r = await actOnFact(id, action, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${back}${tab ? '&' : '?'}problem=1`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(back)}`);
  redirect(r.ok ? back : `${back}${tab ? '&' : '?'}problem=1`);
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
  if (!value) redirect(`${EDIT}?tab=experience&exp=invalid`);
  const id = String(form.get('id') ?? '');
  let r: Result<unknown>;
  try {
    r = id ? await correctExperience(id, value, token) : await addExperience(value, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${EDIT}?tab=experience&exp=problem`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(`${EDIT}?tab=experience`)}`);
  redirect(r.ok ? `${EDIT}?tab=experience&exp=saved` : `${EDIT}?tab=experience&exp=problem`);
}

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? '')
    .trim()
    .slice(0, max + 1);

export async function saveSkillAction(form: FormData): Promise<void> {
  const token = await requireAccessToken(`${EDIT}?tab=skills`);
  const name = clean(form.get('name'), 80);
  if (!name || name.length > 80) redirect(`${EDIT}?tab=skills&skill=invalid`);
  let r: Result<unknown>;
  try {
    const level = Number(form.get('level'));
    r = await addSkill({ name, ...(level === 1 || level === 2 || level === 3 ? { level } : {}) }, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${EDIT}?tab=skills&skill=problem`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(`${EDIT}?tab=skills`)}`);
  redirect(`${EDIT}?tab=skills&skill=${r.ok ? 'saved' : 'problem'}`);
}

export async function saveEducationAction(form: FormData): Promise<void> {
  const token = await requireAccessToken(`${EDIT}?tab=education`);
  const degree = clean(form.get('degree'), 120);
  const school = clean(form.get('school'), 120);
  const year = String(form.get('year') ?? '').trim();
  if (!degree || !school || degree.length > 120 || school.length > 120 || !/^\d{4}$/.test(year)) {
    redirect(`${EDIT}?tab=education&edu=invalid`);
  }
  let r: Result<unknown>;
  try {
    r = await addEducation({ degree, school, year }, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${EDIT}?tab=education&edu=problem`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(`${EDIT}?tab=education`)}`);
  redirect(`${EDIT}?tab=education&edu=${r.ok ? 'saved' : 'problem'}`);
}

export async function saveLinkAction(form: FormData): Promise<void> {
  const token = await requireAccessToken(`${EDIT}?tab=links`);
  const site = String(form.get('site') ?? '');
  const url = normalizeLink(String(form.get('url') ?? ''));
  const kind = site in LINK_SITES && url ? apiSite(site, url) : null;
  if (!kind) redirect(`${EDIT}?tab=links&link=invalid`);
  let r: Result<unknown>;
  try {
    r = await addLink({ site: kind, url }, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${EDIT}?tab=links&link=problem`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(`${EDIT}?tab=links`)}`);
  // The API refuses a link that is not https, or not on the site named (a "GitHub" link has to be on github.com).
  redirect(`${EDIT}?tab=links&link=${r.ok ? 'saved' : r.problem.status === 422 || r.problem.status === 400 ? 'invalid' : 'problem'}`);
}

export async function saveProjectAction(form: FormData): Promise<void> {
  const here = `${EDIT}?tab=projects`;
  const token = await requireAccessToken(here);
  const name = String(form.get('name') ?? '').trim();
  const description = String(form.get('description') ?? '').trim();
  const rawUrl = String(form.get('url') ?? '').trim();
  const url = rawUrl ? normalizeLink(rawUrl) : '';
  if (!name || name.length > 120 || description.length > 1000 || (rawUrl && !url)) redirect(`${here}&project=invalid`);
  let r: Result<unknown>;
  try {
    r = await addProject({ name, ...(description ? { description } : {}), ...(url ? { url } : {}) }, token);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    redirect(`${here}&project=problem`);
  }
  if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(here)}`);
  redirect(`${here}&project=${r.ok ? 'saved' : r.problem.status === 422 || r.problem.status === 400 ? 'invalid' : 'problem'}`);
}
