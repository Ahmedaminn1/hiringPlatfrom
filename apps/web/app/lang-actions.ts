'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { isLang, LANG_COOKIE } from '../lib/i18n/lang';

/** Remembers the visitor's language for a year, then redraws the page they are on (no redirect, so they stay where they were). */
export async function setLang(formData: FormData): Promise<void> {
  const v = formData.get('lang');
  if (!isLang(v)) return;
  (await cookies()).set(LANG_COOKIE, v, {
    path: '/',
    maxAge: 365 * 24 * 3600,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  revalidatePath('/', 'layout');
}
