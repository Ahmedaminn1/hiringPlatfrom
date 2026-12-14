'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { saveMyAccount } from '../../../lib/candidate';
import { safeNext } from '../../../lib/safe-path';
import { requireAccessToken } from '../../../lib/session';
import { getT } from '../../../lib/i18n/server';

export interface AccountState {
  error?: string;
  typed?: { full_name: string; email: string };
}

export async function saveAccount(_prev: AccountState, form: FormData): Promise<AccountState> {
  const t = await getT();
  const next = safeNext(String(form.get('next') ?? ''));
  const token = await requireAccessToken(`/me/account?next=${encodeURIComponent(next)}`);
  const full_name = String(form.get('full_name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const again = String(form.get('again') ?? '');
  const typed = { full_name, email };
  if (full_name.length < 2) return { error: t('اكتب اسمك.'), typed };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t('اكتب إيميل صح.'), typed };
  if (password.length < 8) return { error: t('الباسورد لازم يكون 8 حروف على الأقل.'), typed };
  if (password !== again) return { error: t('الباسوردين مش زي بعض.'), typed };
  try {
    const r = await saveMyAccount({ full_name, email, password }, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(`/me/account?next=${encodeURIComponent(next)}`)}`);
      return { error: r.problem.message_ar, typed };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نحفظ الحساب دلوقتي. جرّب تاني.'), typed };
    throw e;
  }
  redirect(next);
}
