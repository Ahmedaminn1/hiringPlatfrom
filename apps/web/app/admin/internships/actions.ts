'use server';

import { redirect } from 'next/navigation';
import { actAsAdmin } from '../../../lib/admin-page';
import { saveSettings } from '../../../lib/admin';
import { createProgram } from '../../../lib/internships';

const HERE = '/admin/internships';

export async function programAction(form: FormData): Promise<void> {
  const text = (k: string) => String(form.get(k) ?? '').trim();
  const body = {
    slug: text('slug'),
    title: text('title'),
    category: text('category'),
    starts_on: text('starts_on'),
    weeks: Number(text('weeks')),
    max_companies: Number(text('max_companies')),
    max_interns: Number(text('max_interns')),
    ...(text('shared_session') ? { shared_session: text('shared_session') } : {}),
  };
  if (!/^[a-z0-9-]{3,60}$/.test(body.slug) || body.title.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(body.starts_on)) {
    redirect(`${HERE}?problem=program_incomplete`);
  }
  await actAsAdmin(HERE, (t) => createProgram(body, t));
}

/** Turns the public internships section on or off (a senior admin's decision, kept in the audit log). */
export async function launchAction(form: FormData): Promise<void> {
  const on = form.get('on') === '1';
  await actAsAdmin(HERE, (t) => saveSettings({ internships_public_enabled: on }, t));
}
