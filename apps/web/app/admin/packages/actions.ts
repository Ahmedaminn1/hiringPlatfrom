'use server';

import { redirect } from 'next/navigation';
import { createPlan, updatePlan, type PlanInput } from '../../../lib/admin';
import { actAsAdmin } from '../../../lib/admin-page';

const HERE = '/admin/packages';

/** Arabic digits are accepted too; empty means "no limit" where that is allowed. */
function number(form: FormData, key: string): number | null {
  const s = String(form.get(key) ?? '')
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  return s === '' ? null : Number(s);
}

export async function savePlanAction(form: FormData): Promise<void> {
  const code = String(form.get('code') ?? '');
  const name = String(form.get('name') ?? '').trim();
  const price = number(form, 'price');
  const days = number(form, 'days');
  const jobs = number(form, 'jobs');
  const cvs = number(form, 'cvs');
  const whole = (n: number | null) => n === null || (Number.isInteger(n) && n >= 1 && n <= 100_000);
  if (name.length < 2 || price === null || !(price >= 0) || days === null || !whole(days) || days > 3650 || !whole(jobs) || !whole(cvs))
    redirect(`${HERE}?problem=invalid_plan`);
  const body: PlanInput = {
    name,
    price_egp: price,
    duration_days: days,
    job_posts_limit: jobs,
    cv_limit: cvs,
    active: form.get('active') === 'on',
  };
  await actAsAdmin(HERE, (t) => (code ? updatePlan(code, body, t) : createPlan(body, t)));
}
