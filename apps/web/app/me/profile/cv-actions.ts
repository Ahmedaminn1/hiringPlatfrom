'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { deleteMyCv, uploadMyCv } from '../../../lib/cv';
import { MAX_DOCUMENT_BYTES } from '../../../lib/documents';
import { safeNext } from '../../../lib/safe-path';
import { sendPixelLater } from '../../../lib/pixel-event';
import { requireAccessToken } from '../../../lib/session';
import { getT } from '../../../lib/i18n/server';

export interface CvActionState {
  done?: boolean;
  fileName?: string;
  error?: string;
}
const HERE = '/me/profile';

export async function uploadCvAction(_prev: CvActionState, form: FormData): Promise<CvActionState> {
  const t = await getT();
  const token = await requireAccessToken(HERE);
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: t('اختار الملف الأول.') };
  if (file.size > MAX_DOCUMENT_BYTES) return { error: t('الملف أكبر من 5 ميجا.') };
  const body = new FormData();
  body.set('file', file, file.name);
  try {
    const r = await uploadMyCv(body, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
      return { error: r.problem.message_ar };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نرفع الملف دلوقتي. جرب تاني بعد شوية.') };
    throw e;
  }
  await sendPixelLater('CvUploaded');
  revalidatePath(HERE);
  // From the apply page the candidate goes straight back to it; only a path on this site is accepted.
  const next = form.get('next');
  if (typeof next === 'string' && next) redirect(safeNext(next, HERE));
  return { done: true, fileName: file.name.slice(0, 120) };
}

export async function deleteCvAction(): Promise<void> {
  const token = await requireAccessToken(HERE);
  try {
    const r = await deleteMyCv(token);
    if (!r.ok && r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(HERE)}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  revalidatePath(HERE);
}
