'use client';

import { useActionState } from 'react';
import { useT } from '../../../lib/i18n/client';
import { deletePhotoAction, uploadPhotoAction, type PhotoState } from './photo-actions';

export function PhotoBox({ has, initial, stamp }: { has: boolean; initial: string; stamp: number }) {
  const t = useT();
  const [state, action, pending] = useActionState<PhotoState, FormData>(uploadPhotoAction, {});
  return (
    <section
      className="stitch rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
      aria-labelledby="photo-h"
    >
      <h2 id="photo-h" className="font-title text-title-lg text-light-on-surface">
        {t('الصورة الشخصية')}
      </h2>
      <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md">
        {has ? (
          <img className="w-16 h-16 rounded-full object-cover shrink-0" src={`/me/photo/file?v=${stamp}`} alt="" width={64} height={64} />
        ) : (
          <span
            className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0"
            aria-hidden="true"
          >
            {initial}
          </span>
        )}
        <div className="flex flex-col gap-gutter-sm min-w-0 flex-1">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('صورة واضحة لوشك، PNG أو JPG أو WebP، لحد 2 ميجا. إنت بس اللي بتشوفها دلوقتي.')}
          </p>
          <form action={action} className="flex flex-wrap items-end gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
              <label htmlFor="photo-file" className="font-label text-label-md text-light-on-surface">
                {has ? t('غيّر الصورة') : t('ارفع صورة')}
              </label>
              <input id="photo-file" name="file" type="file" accept="image/png,image/jpeg,image/webp" />
            </div>
            <button type="submit" className="button" disabled={pending}>
              {pending ? t('بنرفع…') : t('احفظ الصورة')}
            </button>
          </form>
          {state.error ? (
            <p className="error" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.done ? (
            <p className="notice" role="status">
              {t('الصورة اتحفظت.')}
            </p>
          ) : null}
          {has ? (
            <form action={deletePhotoAction}>
              <button type="submit" className="button secondary">
                {t('امسح الصورة')}
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </section>
  );
}
