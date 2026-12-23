'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../lib/api';
import { candidateLogin, getMyAccount, requestOtp, verifyOtp } from '../../lib/candidate';
import { toE164, toOtpCode } from '../../lib/phone';
import { safeNext } from '../../lib/safe-path';
import { setSession } from '../../lib/session';
import { getT } from '../../lib/i18n/server';

export interface LoginState {
  step: 'phone' | 'code';
  /** Only after the code was requested: the number the code went to, in the form the API wants. */
  phone?: string;
  error?: string;
  /** The country code picked from the list, kept with what was typed. */
  cc?: string;
  /** What was typed, when the number is refused: React empties the form, so it is put back. */
  typed?: string;
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const t = await getT();
  const intent = String(form.get('intent') ?? '');
  if (intent === 'back') return { step: 'phone' };

  if (intent === 'send') {
    const typed = String(form.get('phone') ?? '');
    const cc = String(form.get('phone_cc') ?? '') || undefined;
    const phone = toE164(typed, cc);
    if (!phone) return { step: 'phone', error: t('الرقم مش مظبوط للبلد اللي اخترتها.'), typed, cc };
    try {
      const r = await requestOtp(phone);
      if (!r.ok) return { step: 'phone', error: r.problem.message_ar, typed, cc };
    } catch (e) {
      if (e instanceof ApiError) return { step: 'phone', error: t('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.'), typed, cc };
      throw e;
    }
    return { step: 'code', phone };
  }

  // intent === 'verify'
  const phone = toE164(String(form.get('phone') ?? ''));
  if (!phone) return { step: 'phone', error: t('اكتب رقم الموبايل من الأول.') };
  const code = toOtpCode(String(form.get('code') ?? ''));
  if (!code) return { step: 'code', phone, error: t('الكود 6 أرقام.') };
  let tokens;
  try {
    const r = await verifyOtp(phone, code);
    if (!r.ok)
      return { step: 'code', phone, error: r.problem.status === 401 ? t('الكود مش صح أو انتهى. اطلب كود جديد.') : r.problem.message_ar };
    tokens = r.data;
  } catch (e) {
    if (e instanceof ApiError) return { step: 'code', phone, error: t('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.') };
    throw e;
  }
  await setSession(tokens);
  const next = safeNext(String(form.get('next') ?? ''));
  // The first time (or after a forgotten password) the candidate goes on to make the account / a new password.
  const reset = form.get('reset') === '1';
  let hasAccount = true;
  try {
    const a = await getMyAccount(tokens.access_token);
    if (a.ok) hasAccount = a.data.has_account;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  if (!hasAccount || reset) redirect(`/me/account?${reset && hasAccount ? 'reset=1&' : ''}next=${encodeURIComponent(next)}`);
  redirect(next);
}

export interface PasswordLoginState {
  error?: string;
  typed?: string;
}

/** Sign-in of a candidate who made an account: email or phone, and the password. */
export async function loginWithPassword(_prev: PasswordLoginState, form: FormData): Promise<PasswordLoginState> {
  const t = await getT();
  const typed = String(form.get('identifier') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const identifier = typed.includes('@') ? typed.toLowerCase() : toE164(typed);
  if (!identifier) return { error: t('اكتب الإيميل أو رقم موبايل مصري صح.'), typed };
  if (!password) return { error: t('اكتب الباسورد.'), typed };
  let tokens;
  try {
    const r = await candidateLogin(identifier, password);
    if (!r.ok) return { error: r.problem.message_ar, typed };
    tokens = r.data;
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نوصل للخدمة دلوقتي. جرب تاني.'), typed };
    throw e;
  }
  await setSession(tokens);
  redirect(safeNext(String(form.get('next') ?? '')));
}
