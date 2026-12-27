'use server';

import { redirect } from 'next/navigation';
import { setListed } from '../../../lib/admin';
import { requireAdminToken } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Takes a company or an applicant off its list, or puts it back. Back to the list it was done from. */
export async function setListedAction(form: FormData) {
  const kind = form.get('kind') === 'companies' ? 'companies' : 'applicants';
  const id = String(form.get('id') ?? '');
  const hidden = form.get('hidden') === '1';
  const list = `/admin/browse/${kind}`;
  if (!UUID.test(id)) redirect(list);
  const token = await requireAdminToken(list);
  let outcome = hidden ? 'done=1' : 'done=back';
  try {
    const r = await setListed(kind, id, hidden, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/admin/session/refresh?next=${encodeURIComponent(list)}`);
      outcome = `problem=${encodeURIComponent(r.problem.code)}`;
    }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    outcome = 'problem=failed';
  }
  redirect(`${list}?${hidden ? '' : 'show=hidden&'}${outcome}`);
}
