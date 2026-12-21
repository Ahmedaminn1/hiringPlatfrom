'use client';

import { useActionState, useState } from 'react';
import { MAX_DOCUMENT_BYTES } from '../../../lib/documents';
import { deleteCvAction, uploadCvAction, type CvActionState } from './cv-actions';
import { useLoc } from '../../../lib/i18n/client';
import { dateLabel } from '../../../lib/labels';
import { Icon } from '../../icons';

export function CvBox({ has, uploadedAt, next, fileName }: { has: boolean; uploadedAt?: string; next?: string; fileName?: string | null }) {
  const loc = useLoc();
  const { t } = loc;
  const [state, action, pending] = useActionState<CvActionState, FormData>(uploadCvAction, {});
  const [chosen, setChosen] = useState('');
  const uploaded = has || state.done;
  return (
    <section className="panel" aria-labelledby="cv">
      <h2 id="cv">
        {t('السيرة الذاتية (CV)')}
        {uploaded ? <span className="done-pill">✓ {t('مرفوعة')}</span> : null}
      </h2>
      {has && fileName ? (
        <div className="cv-file">
          <span className="cv-file-ico">
            <Icon name="clipboard" />
          </span>
          <bdi className="file-name">{fileName}</bdi>
        </div>
      ) : null}
      <p className="hint">
        {has ? (uploadedAt ? t('مرفوعة من {date}.', { date: dateLabel(uploadedAt, loc) ?? '' }) : t('مرفوعة.')) : t('لسه ما رفعتش.')}{' '}
        {t('الشركة بتشوفها بعد ما تضمك للقايمة المختصرة، وكل مرة بتفتحها بتظهرلك في «مين شاف بياناتي».')}
      </p>
      <form action={action} className="form" aria-label={t('رفع السيرة الذاتية')}>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <label htmlFor="cv-file">{t('{action} (PDF أو صورة، لحد 5 ميجا)', { action: has ? t('استبدلها') : t('ارفعها') })}</label>
        <input
          id="cv-file"
          className="link-box"
          type="file"
          name="file"
          accept="application/pdf,image/jpeg,image/png"
          required
          onChange={(e) => {
            e.target.setCustomValidity((e.target.files?.[0]?.size ?? 0) > MAX_DOCUMENT_BYTES ? t('الملف أكبر من 5 ميجا.') : '');
            setChosen(e.target.files?.[0]?.name ?? '');
          }}
        />
        {chosen && !state.done ? <p className="chosen-file">📎 {chosen}</p> : null}
        {state.done ? (
          <p className="notice upload-done" role="status">
            <span className="check" aria-hidden="true">
              ✓
            </span>
            <span>
              {t('السيرة اترفعت.')}
              {state.fileName ? <bdi className="file-name"> {state.fileName}</bdi> : null}
            </span>
          </p>
        ) : null}
        {state.error ? (
          <p className="error" role="alert">
            {state.error}
          </p>
        ) : null}
        <button className="button" type="submit" disabled={pending}>
          {pending ? t('بنرفع…') : t('ارفع')}
        </button>
      </form>
      {has ? (
        <form action={deleteCvAction}>
          <button className="button secondary" type="submit">
            {t('امسح السيرة')}
          </button>
        </form>
      ) : null}
    </section>
  );
}
