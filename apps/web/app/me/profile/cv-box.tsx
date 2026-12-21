'use client';

import { useActionState, useState } from 'react';
import { MAX_DOCUMENT_BYTES } from '../../../lib/documents';
import { deleteCvAction, uploadCvAction, type CvActionState } from './cv-actions';
import { useLoc } from '../../../lib/i18n/client';
import { dateLabel } from '../../../lib/labels';
import { MIcon } from '../../material-icons';
import { BTN, BTN_DANGER, CARD_LG, FOOT, H2, ITEM, LABEL, SUB } from './edit-ui';

export function CvBox({ has, uploadedAt, next, fileName }: { has: boolean; uploadedAt?: string; next?: string; fileName?: string | null }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<CvActionState, FormData>(uploadCvAction, {});
  const [chosen, setChosen] = useState('');
  const uploaded = has || state.done;
  return (
    <section className={CARD_LG} aria-labelledby="cv">
      <div className="flex items-center gap-gutter-sm">
        <h2 id="cv" className={H2}>
          {t('السيرة الذاتية (CV)')}
        </h2>
        {uploaded ? (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
            <MIcon name="check" size={16} />
            {t('مرفوعة')}
          </span>
        ) : null}
      </div>
      <div className={`${ITEM} sm:flex-row sm:items-center`}>
        <div className="flex items-start gap-gutter-md min-w-0">
          <div className="w-11 h-11 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <MIcon name="picture_as_pdf" size={24} />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            {has && fileName ? (
              <bdi dir="ltr" className="font-mono text-title-md text-light-on-surface truncate text-right">
                {fileName}
              </bdi>
            ) : null}
            <p className={`${SUB} text-pretty`}>
              {has ? (uploadedAt ? t('مرفوعة من {date}.', { date: dateLabel(uploadedAt, loc) ?? '' }) : t('مرفوعة.')) : t('لسه ما رفعتش.')}{' '}
              {t('الشركة بتشوفها بعد ما تضمك للقايمة المختصرة، وكل مرة بتفتحها بتظهرلك في «مين شاف بياناتي».')}
            </p>
          </div>
        </div>
      </div>
      <form action={action} className="contents" aria-label={t('رفع السيرة الذاتية')}>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <div className="flex flex-col gap-2">
          <label htmlFor="cv-file" className={LABEL}>
            {t('{action} (PDF أو صورة، لحد 5 ميجا)', { action: has ? t('استبدلها') : t('ارفعها') })}
          </label>
          <div className="relative rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low px-4 py-4 flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container transition-colors">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <MIcon name="upload_file" size={24} className="text-light-primary shrink-0" />
              <span className="font-body text-body-md text-light-on-surface-variant truncate">
                {chosen && !state.done ? chosen : t('اسحب الملف هنا أو اضغط للاختيار')}
              </span>
            </div>
            <span
              className="px-3.5 py-1.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              {t('اختار ملف')}
            </span>
            <input
              id="cv-file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              type="file"
              name="file"
              accept="application/pdf,image/jpeg,image/png"
              required
              onChange={(e) => {
                e.target.setCustomValidity((e.target.files?.[0]?.size ?? 0) > MAX_DOCUMENT_BYTES ? t('الملف أكبر من 5 ميجا.') : '');
                setChosen(e.target.files?.[0]?.name ?? '');
              }}
            />
          </div>
        </div>
        {state.done ? (
          <p className="font-label text-label-md text-light-on-secondary-container" role="status">
            <span aria-hidden="true">✓ </span>
            {t('السيرة اترفعت.')}
            {state.fileName ? <bdi className="file-name"> {state.fileName}</bdi> : null}
          </p>
        ) : null}
        {state.error ? (
          <p className="font-label text-label-md text-light-error" role="alert">
            {state.error}
          </p>
        ) : null}
        <div className={FOOT}>
          <button className={BTN} type="submit" disabled={pending}>
            {pending ? t('بنرفع…') : t('ارفع')}
          </button>
          {has ? (
            <button className={BTN_DANGER} type="submit" formAction={deleteCvAction} formNoValidate>
              {t('امسح السيرة')}
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
