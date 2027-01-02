'use server';

import { msg } from '../../../lib/i18n/lang';
import { redirect } from 'next/navigation';
import { adminLogin } from '../../../lib/admin';
import { getAdminMe } from '../../../lib/admin-me';
import { setAdminSession } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';
import { staffLogout } from '../../../lib/company';
import { toOtpCode } from '../../../lib/phone';
import { safeAdminNext } from '../../../lib/safe-path';
import { getT } from '../../../lib/i18n/server';

export interface AdminLoginState {
  error?: string;
  email?: string;
  /** The platform setting admin_totp_required is on: the code field is shown. */
  needTotp?: boolean;
}

const BAD = msg('الإيميل أو الباسورد أو الكود غلط، أو الحساب مقفول مؤقتا. حاول تاني بعد شوية.');
const NETWORK = msg('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.');

export async function signInAdmin(_prev: AdminLoginState, form: FormData): Promise<AdminLoginState> {
  const t = await getT();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const typed = String(form.get('totp') ?? '').trim();
  const totp = typed ? toOtpCode(typed) : null;
  if (!email || !password) return { error: t('اكتب الإيميل والباسورد.'), email };
  if (typed && !totp) return { error: t('كود التطبيق 6 أرقام.'), email, needTotp: true };
  let tokens;
  try {
    const r = await adminLogin(email, password, totp ?? undefined);
    if (!r.ok) {
      if (r.problem.code === 'totp_required') return { error: t('اكتب كود تطبيق التحقق.'), email, needTotp: true };
      return { error: r.problem.code === 'totp_not_set_up' ? r.problem.message_ar : t(BAD), email, needTotp: Boolean(typed) };
    }
    tokens = r.data;
    // The same API call signs in company staff. Only an admin account is kept.
    const check = await getAdminMe(tokens.access_token);
    if (!check.ok) {
      await staffLogout(tokens.refresh_token);
      return { error: t('الحساب ده مش حساب مشرف.'), email };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t(NETWORK), email };
    throw e;
  }
  await setAdminSession(tokens, true);
  redirect(safeAdminNext(String(form.get('next') ?? '')));
}
