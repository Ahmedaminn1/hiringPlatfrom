'use server';

import { msg } from '../../../lib/i18n/lang';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { staffLogin } from '../../../lib/company';
import { safeEmployerNext } from '../../../lib/safe-path';
import { setStaffSession } from '../../../lib/staff-session';
import { getT } from '../../../lib/i18n/server';

export interface StaffLoginState {
  error?: string;
  /** Put back after a refusal: React empties the form. */
  email?: string;
}

// One message for a wrong email and a wrong password (and a locked account): the screen never says which part was wrong.
const BAD = msg('الإيميل أو الباسورد غلط، أو الحساب مقفول مؤقتًا. حاول تاني بعد شوية.');
const NETWORK = msg('مقدرناش نوصّل للخدمة دلوقتي. جرّب تاني.');

export async function login(_prev: StaffLoginState, form: FormData): Promise<StaffLoginState> {
  const t = await getT();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (!email || !password) return { error: t('اكتب الإيميل والباسورد.'), email };
  let tokens;
  try {
    const r = await staffLogin(email, password);
    if (!r.ok) return { error: r.problem.status === 401 || r.problem.status === 400 ? t(BAD) : r.problem.message_ar, email };
    tokens = r.data;
  } catch (e) {
    if (e instanceof ApiError) return { error: t(NETWORK), email };
    throw e;
  }
  await setStaffSession(tokens, true);
  redirect(safeEmployerNext(String(form.get('next') ?? '')));
}
