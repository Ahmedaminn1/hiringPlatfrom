'use server';

import { msg } from '../../../../lib/i18n/lang';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { staffSetPassword } from '../../../../lib/company';
import { isLinkToken } from '../../../../lib/link-token';
import { getT } from '../../../../lib/i18n/server';

export interface SetupState {
  error?: string;
  /** Which field to mark. */
  field?: 'password' | 'confirm';
}

const NETWORK = msg('مقدرناش نوصّل للخدمة دلوقتي. جرّب تاني.');

export async function setPassword(_prev: SetupState, form: FormData): Promise<SetupState> {
  const t = await getT();
  const token = String(form.get('token') ?? '');
  const password = String(form.get('password') ?? '');
  if (!isLinkToken(token)) return { error: t('اللينك ده مش صحيح.') };
  // The API's own limits (PasswordSetupBody).
  if (password.length < 10) return { error: t('الباسورد لازم يكون 10 حروف على الأقل.'), field: 'password' };
  if (password.length > 256) return { error: t('الباسورد طويل أوي (256 حرف بالكتير).'), field: 'password' };
  if (password !== String(form.get('confirm') ?? '')) return { error: t('الباسوردين مش زي بعض.'), field: 'confirm' };
  try {
    const r = await staffSetPassword(token, password);
    if (!r.ok) return { error: r.problem.message_ar };
  } catch (e) {
    if (e instanceof ApiError) return { error: t(NETWORK) };
    throw e;
  }
  redirect('/employer/login?setup=1');
}
