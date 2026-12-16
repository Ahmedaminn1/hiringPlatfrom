'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { saveJob, unsaveJob } from '../../../lib/saved-jobs';
import { safeNext } from '../../../lib/safe-path';
import { requireAccessToken } from '../../../lib/session';

/** Save or unsave one job, then back to the page it was pressed on (only a path on this site is accepted). */
export async function toggleSavedAction(form: FormData): Promise<void> {
  const id = String(form.get('job') ?? '');
  const was = form.get('saved') === 'yes';
  const next = safeNext(String(form.get('next') ?? ''), '/me/saved');
  const token = await requireAccessToken(next);
  let problem = '';
  try {
    const r = was ? await unsaveJob(id, token) : await saveJob(id, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(next)}`);
      problem = r.problem.code;
    }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    problem = 'failed';
  }
  revalidatePath(next.split('?')[0] ?? next);
  revalidatePath('/me/saved');
  const sep = next.includes('?') ? '&' : '?';
  redirect(problem ? `${next}${sep}saveproblem=${encodeURIComponent(problem)}` : next);
}
