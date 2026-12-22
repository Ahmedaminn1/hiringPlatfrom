'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { removeMyCover, removeMyLogo, setMyCover, setMyLogo } from '../../../lib/company';
import { requireStaffToken } from '../../../lib/staff-session';
import { getT } from '../../../lib/i18n/server';

export interface LogoState {
  done?: boolean;
  error?: string;
}

const HERE = '/employer/logo';
const MAX_LOGO_BYTES = 1024 * 1024;
const MAX_COVER_BYTES = 2 * 1024 * 1024;

export async function uploadLogoAction(_prev: LogoState, form: FormData): Promise<LogoState> {
  const t = await getT();
  const token = await requireStaffToken(HERE);
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: t('اختار الصورة الأول.') };
  if (file.size > MAX_LOGO_BYTES) return { error: t('الصورة أكبر من 1 ميجا.') };
  const body = new FormData();
  body.set('file', file, file.name);
  try {
    const r = await setMyLogo(body, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(HERE)}`);
      if (r.problem.code === 'file_type_not_allowed') return { error: t('الصورة لازم تكون PNG أو JPG أو WebP.') };
      return { error: r.problem.message_ar };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نرفع الصورة دلوقتي. جرّب تاني بعد شوية.') };
    throw e;
  }
  revalidatePath(HERE);
  return { done: true };
}

export async function removeLogoAction(): Promise<void> {
  const token = await requireStaffToken(HERE);
  const r = await removeMyLogo(token);
  if (!r.ok && r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(HERE)}`);
  revalidatePath(HERE);
  redirect(`${HERE}?removed=1`);
}

export async function uploadCoverAction(_prev: LogoState, form: FormData): Promise<LogoState> {
  const t = await getT();
  const token = await requireStaffToken(HERE);
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: t('اختار الصورة الأول.') };
  if (file.size > MAX_COVER_BYTES) return { error: t('الصورة أكبر من 2 ميجا.') };
  const body = new FormData();
  body.set('file', file, file.name);
  try {
    const r = await setMyCover(body, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(HERE)}`);
      if (r.problem.code === 'file_type_not_allowed') return { error: t('الصورة لازم تكون PNG أو JPG أو WebP.') };
      return { error: r.problem.message_ar };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نرفع الصورة دلوقتي. جرّب تاني بعد شوية.') };
    throw e;
  }
  revalidatePath(HERE);
  return { done: true };
}

export async function removeCoverAction(): Promise<void> {
  const token = await requireStaffToken(HERE);
  const r = await removeMyCover(token);
  if (!r.ok && r.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(HERE)}`);
  revalidatePath(HERE);
  redirect(`${HERE}?done=cover_removed`);
}
