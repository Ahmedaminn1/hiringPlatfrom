'use client';

import { useActionState } from 'react';
import { useT } from '../../../lib/i18n/client';
import { deletePhotoAction, uploadPhotoAction, type PhotoState } from './photo-actions';

export function PhotoBox({ has, initial, stamp }: { has: boolean; initial: string; stamp: number }) {
  const t = useT();
  const [state, action, pending] = useActionState<PhotoState, FormData>(uploadPhotoAction, {});
  return (
    <section className="panel photo-box" aria-labelledby="photo-h">
      <h2 id="photo-h">{t('الصورة الشخصية')}</h2>
      <div className="photo-row">
        {has ? (
          <img className="avatar profile-avatar has-photo" src={`/me/photo/file?v=${stamp}`} alt="" width={84} height={84} />
        ) : (
          <span className="avatar profile-avatar" aria-hidden="true">
            {initial}
          </span>
        )}
        <div>
          <p className="hint">{t('صورة واضحة لوشك، PNG أو JPG أو WebP، لحد 2 ميجا. إنت بس اللي بتشوفها دلوقتي.')}</p>
          <form action={action} className="form photo-form">
            <div className="field">
              <label htmlFor="photo-file">{has ? t('غيّر الصورة') : t('ارفع صورة')}</label>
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
