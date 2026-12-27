'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAdminToken } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';
import type { Result } from '../../../lib/candidate';
import { deleteCvLead, markCvLead } from '../../../lib/cv-leads';
import { cairoLocalToIso } from '../../../lib/labels';

const HERE = '/admin/cvs';
/** The last name typed on this computer, so it is not typed again for every person. */
const BY_COOKIE = 'cv_done_by';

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

/** A form sends only what it is about: a stage with what that stage needs, or the note alone. */
export async function markAction(form: FormData): Promise<void> {
  const text = (k: string) => (typeof form.get(k) === 'string' ? String(form.get(k)).trim() : undefined);
  const local = text('interview_at');
  const status = text('status');
  const update = {
    status,
    interview_at: status === 'interview' ? (cairoLocalToIso(local ?? '') ?? undefined) : undefined,
    stage_label: status === 'custom' ? text('stage_label') : undefined,
    note: text('note'),
    done_by: text('done_by'),
  };
  const named = (update.done_by?.length ?? 0) >= 2;
  const missing = !named
    ? 'done_by_required'
    : update.status === 'interview' && !update.interview_at
      ? 'interview_time_required'
      : update.status === 'custom' && (update.stage_label?.length ?? 0) < 2
        ? 'stage_label_required'
        : '';
  if (missing) {
    const back = new URLSearchParams(String(form.get('back') ?? ''));
    back.set('problem', missing);
    redirect(`${HERE}?${back}`);
  }
  (await cookies()).set(BY_COOKIE, update.done_by!, {
    path: HERE,
    maxAge: 30 * 24 * 60 * 60,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  await act(form, 'note' in Object.fromEntries(form) ? 'noted' : 'marked', (t) => markCvLead(String(form.get('id') ?? ''), update, t));
}

export async function deleteAction(form: FormData): Promise<void> {
  if (form.get('confirm') !== 'on') {
    const back = new URLSearchParams(String(form.get('back') ?? ''));
    back.set('problem', 'confirm_required');
    redirect(`${HERE}?${back}`);
  }
  await act(form, 'deleted', (t) => deleteCvLead(String(form.get('id') ?? ''), t));
}
