'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { saveMyAccount } from '../../../lib/candidate';
import { CATEGORIES } from '../../../lib/job-form';
import { grantJobAlertsConsent, setJobAlerts } from '../../../lib/job-alerts';
import { safeNext } from '../../../lib/safe-path';
import { sendPixelLater } from '../../../lib/pixel-event';
import { requireAccessToken } from '../../../lib/session';
import { getT } from '../../../lib/i18n/server';

export interface AccountState {
  error?: string;
  typed?: { full_name: string; email: string; field: string; alerts: boolean };
}

async function saveField(field: string, alerts: boolean, token: string): Promise<boolean> {
  try {
    const saved = await setJobAlerts([field], token);
    if (!saved.ok) return false;
    if (!alerts || !saved.data.text_version) return true;
    return (await grantJobAlertsConsent(saved.data.text_version, token)).ok;
  } catch (e) {
    if (e instanceof ApiError) return false;
    throw e;
  }
}

export async function saveAccount(_prev: AccountState, form: FormData): Promise<AccountState> {
  const t = await getT();
  const next = safeNext(String(form.get('next') ?? ''));
  const token = await requireAccessToken(`/me/account?next=${encodeURIComponent(next)}`);
  const full_name = String(form.get('full_name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const again = String(form.get('again') ?? '');
  const field = String(form.get('field') ?? '');
  const alerts = form.get('alerts') === 'yes';
  // A forgotten password comes through here too, and asks for neither.
  const creating = form.get('creating') === '1';
  const typed = { full_name, email, field, alerts };
  if (full_name.length < 2) return { error: t('اكتب اسمك.'), typed };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t('اكتب إيميل صح.'), typed };
  if (creating && !CATEGORIES.includes(field)) return { error: t('اختار مجال شغلك.'), typed };
  if (password.length < 8) return { error: t('الباسورد لازم يكون 8 حروف على الأقل.'), typed };
  if (password !== again) return { error: t('الباسوردين مش زي بعض.'), typed };
  try {
    const r = await saveMyAccount({ full_name, email, password }, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(`/me/account?next=${encodeURIComponent(next)}`)}`);
      return { error: r.problem.message_ar, typed };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نحفظ الحساب دلوقتي. جرب تاني.'), typed };
    throw e;
  }
  if (creating) await sendPixelLater('CompleteRegistration');
  // The account is saved by now: a failure here only sends the person to the alerts box to try again.
  if (creating && !(await saveField(field, alerts, token))) redirect('/me/saved?alerts=problem#job-alerts');
  redirect(next);
}
