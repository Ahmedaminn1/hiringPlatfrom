'use server';

import { redirect } from 'next/navigation';
import { saveSettings } from '../../../lib/admin';
import { actAsAdmin } from '../../../lib/admin-page';
import { toAsciiDigits } from '../../../lib/job-form';

const PAGES = ['/admin/settings', '/admin/whatsapp'];

/** Saves the fields that changed, so the log holds real changes only. Each field "key" comes with "was:key", the value that was shown. */
export async function saveSettingsAction(form: FormData): Promise<void> {
  const here = PAGES.find((p) => p === form.get('here')) ?? '/admin/settings';
  const changes: Record<string, number> = {};
  for (const [name, was] of form.entries()) {
    if (!name.startsWith('was:')) continue;
    const key = name.slice(4);
    const raw = toAsciiDigits(String(form.get(key) ?? '')).trim();
    if (!/^\d{1,6}$/.test(raw)) redirect(`${here}?problem=number_required`);
    if (Number(raw) !== Number(was)) changes[key] = Number(raw);
  }
  if (Object.keys(changes).length === 0) redirect(`${here}?done=1`);
  await actAsAdmin(here, (t) => saveSettings(changes, t));
}
