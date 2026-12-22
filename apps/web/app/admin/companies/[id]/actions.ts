'use server';

import { redirect } from 'next/navigation';
import { assignPlan, setCompanySuspended } from '../../../../lib/admin';
import { actAsAdmin } from '../../../../lib/admin-page';
import { SUSPEND_REASONS } from '../../../../lib/labels';

const text = (form: FormData, k: string) => String(form.get(k) ?? '').trim();

export async function suspendAction(form: FormData): Promise<void> {
  const id = text(form, 'id');
  const here = `/admin/companies/${encodeURIComponent(id)}`;
  const reason_code = text(form, 'reason_code');
  if (!Object.hasOwn(SUSPEND_REASONS, reason_code)) redirect(`${here}?problem=reason_required`);
  if (form.get('confirm') !== 'on') redirect(`${here}?problem=confirm_required`);
  const note = text(form, 'note');
  await actAsAdmin(here, (t) => setCompanySuspended(id, true, { reason_code, ...(note ? { note } : {}) }, t));
}

export async function unsuspendAction(form: FormData): Promise<void> {
  const id = text(form, 'id');
  const note = text(form, 'note');
  await actAsAdmin(`/admin/companies/${encodeURIComponent(id)}`, (t) =>
    setCompanySuspended(id, false, { reason_code: 'reviewed_ok', ...(note ? { note } : {}) }, t),
  );
}

export async function assignPlanAction(form: FormData): Promise<void> {
  const id = text(form, 'id');
  const here = `/admin/companies/${encodeURIComponent(id)}`;
  const plan = text(form, 'plan');
  if (!plan) redirect(`${here}?problem=plan_not_found`);
  if (form.get('confirm') !== 'on') redirect(`${here}?problem=confirm_required`);
  await actAsAdmin(here, (t) => assignPlan(id, plan, t));
}
