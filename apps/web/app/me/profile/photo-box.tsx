'use client';

import { useActionState, useState } from 'react';
import { useT } from '../../../lib/i18n/client';
import { MIcon } from '../../material-icons';
import { deletePhotoAction, uploadPhotoAction, type PhotoState } from './photo-actions';
import { BTN_OUT, BTN_SM, CARD, FOOT, H2, SUB } from './edit-ui';

export function PhotoBox({ has, initial, stamp }: { has: boolean; initial: string; stamp: number }) {
  const t = useT();
  const [state, action, pending] = useActionState<PhotoState, FormData>(uploadPhotoAction, {});
  const [chosen, setChosen] = useState('');
  return (
    <form action={action} className={CARD} aria-labelledby="photo-h">
      <div className="flex flex-col gap-1">
        <h2 id="photo-h" className={H2}>
          {t('الصورة الشخصية')}
        </h2>
        <p className={SUB}>{t('صورة واضحة لوشك، PNG أو JPG أو WebP، لحد 2 ميجا. إنت بس اللي بتشوفها دلوقتي.')}</p>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md">
        {has ? (
          <img
            className="w-16 h-16 rounded-full object-cover shrink-0 ring-2 ring-light-secondary-container"
            src={`/me/photo/file?v=${stamp}`}
            alt=""
            width={64}
            height={64}
          />
        ) : (
          <div
            className="w-16 h-16 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0 ring-2 ring-light-secondary-container"
            aria-hidden="true"
          >
            {initial}
          </div>
        )}
        <label className="relative flex-1 rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low px-4 py-3 flex items-center justify-between gap-gutter-sm cursor-pointer hover:bg-light-surface-container transition-colors">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <MIcon name="add_a_photo" size={22} className="text-light-primary shrink-0" />
            <span className="font-body text-body-md text-light-on-surface-variant min-w-0">
              {chosen ? (
                <bdi className="block truncate">{chosen}</bdi>
              ) : (
                <>
                  {has ? t('غير الصورة') : t('ارفع صورة')}{' '}
                  <bdi dir="ltr" className="whitespace-nowrap">
                    (PNG, JPG, WebP)
                  </bdi>
                </>
              )}
            </span>
          </div>
          <span className="px-3 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-primary shrink-0">
            {t('اختار ملف')}
          </span>
          <input
            id="photo-file"
            name="file"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label={has ? t('غير الصورة') : t('ارفع صورة')}
            onChange={(e) => setChosen(e.target.files?.[0]?.name ?? '')}
          />
        </label>
      </div>
      {state.error ? (
        <p className="error font-label text-label-md text-light-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.done ? (
        <p className="font-label text-label-md text-light-on-secondary-container" role="status">
          {t('الصورة اتحفظت.')}
        </p>
      ) : null}
      <div className={FOOT}>
        <button type="submit" className={BTN_SM} disabled={pending}>
          {pending ? t('بنرفع…') : t('احفظ الصورة')}
        </button>
        {has ? (
          <button type="submit" className={BTN_OUT} formAction={deletePhotoAction} formNoValidate>
            {t('امسح الصورة')}
          </button>
        ) : null}
      </div>
    </form>
  );
}
