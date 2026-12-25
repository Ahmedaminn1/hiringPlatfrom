'use server';

import { redirect } from 'next/navigation';
import { requireAdminToken } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';
import type { Result } from '../../../lib/candidate';
import { deleteCvLead, markCvLead } from '../../../lib/cv-leads';

const HERE = '/admin/cvs';

/** Back to the same filters and page the admin was reading, with what happened. */
async function act(form: FormData, done: string, run: (token: string) => Promise<Result<unknown>>): Promise<never> {
  const back = new URLSearchParams(String(form.get('back') ?? ''));
  const here = back.size ? `${HERE}?${back}` : HERE;
  const token = await requireAdminToken(here);
  try {
    const r = await run(token);
    if (r.ok) back.set('done', done);
    else if (r.problem.status === 401) redirect(`/admin/session/refresh?next=${encodeURIComponent(here)}`);
    else back.set('problem', r.problem.code);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    back.set('problem', 'failed');
  }
  redirect(`${HERE}?${back}`);
}

export async function markAction(form: FormData): Promise<void> {
  await act(form, 'marked', (t) => markCvLead(String(form.get('id') ?? ''), String(form.get('status') ?? ''), t));
}

export async function deleteAction(form: FormData): Promise<void> {
  if (form.get('confirm') !== 'on') {
    const back = new URLSearchParams(String(form.get('back') ?? ''));
    back.set('problem', 'confirm_required');
    redirect(`${HERE}?${back}`);
  }
  await act(form, 'deleted', (t) => deleteCvLead(String(form.get('id') ?? ''), t));
}
