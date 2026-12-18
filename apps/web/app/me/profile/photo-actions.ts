'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { deleteMyPhoto, MAX_PHOTO_BYTES, uploadMyPhoto } from '../../../lib/photo';
import { requireAccessToken } from '../../../lib/session';
import { getT } from '../../../lib/i18n/server';

export interface PhotoState {
  done?: boolean;
  error?: string;
}
const HERE = '/me/profile/edit?tab=general';

export async function uploadPhotoAction(_prev: PhotoState, form: FormData): Promise<PhotoState> {
  const t = await getT();
  const token = await requireAccessToken(HERE);
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: t('اختار الصورة الأول.') };
  if (file.size > MAX_PHOTO_BYTES) return { error: t('الصورة أكبر من 2 ميجا.') };
  const body = new FormData();
  body.set('file', file, file.name);
  try {
    const r = await uploadMyPhoto(body, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
      return { error: r.problem.message_ar };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نرفع الصورة دلوقتي. جرّب تاني بعد شوية.') };
    throw e;
  }
  revalidatePath('/me/profile', 'layout');
  return { done: true };
}

export async function deletePhotoAction(): Promise<void> {
  const token = await requireAccessToken(HERE);
  try {
    const r = await deleteMyPhoto(token);
    if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  revalidatePath('/me/profile', 'layout');
}
