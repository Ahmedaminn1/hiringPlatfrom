'use server';

import { revalidatePath } from 'next/cache';
import { actAsAdmin } from '../../../lib/admin-page';
import { requireAdminToken } from '../../../lib/admin-session';
import { addAdminMember, newAdminLink, updateAdminMember, withViews } from '../../../lib/admin-team';
import { ApiError } from '../../../lib/api';
import { msg } from '../../../lib/i18n/lang';
import { getT } from '../../../lib/i18n/server';

const HERE = '/admin/team';
const NETWORK = msg('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.');
const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim();
const ticked = (form: FormData) => withViews(form.getAll('permissions').map(String));

export interface LinkState {
  error?: string;
  link?: string;
  email?: string;
  emailed?: boolean;
  /** What was typed, to keep the boxes filled after a refusal. */
  full_name?: string;
}

export async function addMember(_prev: LinkState, form: FormData): Promise<LinkState> {
  const t = await getT();
  const full_name = text(form, 'full_name');
  const email = text(form, 'email');
  const department = text(form, 'department').slice(0, 60);
  const typed = { full_name, email };
  if (full_name.length < 2) return { ...typed, error: t('اكتب اسم الموظف.') };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ...typed, error: t('اكتب إيميل صحيح.') };
  const token = await requireAdminToken(HERE);
  try {
    const r = await addAdminMember({ full_name, email, department, permissions: ticked(form) }, token);
    if (!r.ok) return { ...typed, error: r.problem.message_ar };
    revalidatePath(HERE);
    return { link: r.data.setup_link, emailed: r.data.emailed, email };
  } catch (e) {
    if (e instanceof ApiError) return { ...typed, error: t(NETWORK) };
    throw e;
  }
}

export async function saveMember(form: FormData): Promise<void> {
  const toggle = text(form, 'toggle');
  const active = toggle ? toggle === 'enable' : text(form, 'active') === '1';
  await actAsAdmin(HERE, (token) =>
    updateAdminMember(
      text(form, 'id'),
      { full_name: text(form, 'full_name'), department: text(form, 'department').slice(0, 60), permissions: ticked(form), active },
      token,
    ),
  );
}

export async function memberLink(_prev: LinkState, form: FormData): Promise<LinkState> {
  const t = await getT();
  const email = text(form, 'email');
  const token = await requireAdminToken(HERE);
  try {
    const r = await newAdminLink(text(form, 'id'), token);
    return r.ok ? { link: r.data.setup_link, emailed: r.data.emailed, email } : { error: r.problem.message_ar };
  } catch (e) {
    if (e instanceof ApiError) return { error: t(NETWORK) };
    throw e;
  }
}
