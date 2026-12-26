'use server';

import { redirect } from 'next/navigation';
import { deleteApplicant, deleteCompany } from '../../../lib/admin';
import { requireAdminToken } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';
import type { Result } from '../../../lib/candidate';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Done: back to the list. Refused: back to the confirmation page, which says why.
async function remove(list: string, id: string, run: (token: string) => Promise<Result<unknown>>): Promise<never> {
  if (!UUID.test(id)) redirect(list);
  const here = `${list}/${id}/delete`;
  const token = await requireAdminToken(here);
  let problem = '';
  try {
    const r = await run(token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/admin/session/refresh?next=${encodeURIComponent(here)}`);
      problem = r.problem.code;
    }
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    problem = 'failed';
  }
  // Already gone: the confirmation page has nothing to show, so the list says it.
  const back = problem.endsWith('_not_found') ? list : here;
  redirect(problem ? `${back}?problem=${encodeURIComponent(problem)}` : `${list}?done=1`);
}

export async function deleteCompanyAction(form: FormData) {
  const id = String(form.get('id') ?? '');
  const name = String(form.get('name') ?? '').slice(0, 200);
  await remove('/admin/browse/companies', id, (tk) => deleteCompany(id, name, tk));
}

export async function deleteApplicantAction(form: FormData) {
  const id = String(form.get('id') ?? '');
  await remove('/admin/browse/applicants', id, (tk) => deleteApplicant(id, tk));
}
