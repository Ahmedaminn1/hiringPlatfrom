'use client';

import { startTransition, useActionState, useState, type FormEvent } from 'react';
import { capital } from '../../../../../lib/labels';
import type { Offer } from '../../../../../lib/post-hire';
import { offerAction, type OfferState } from './actions';
import { useT } from '../../../../../lib/i18n/client';

/** The offer's terms. The letter beside them is redrawn as they are typed. */
export function OfferForm({ applicationId, name, draft }: { applicationId: string; name: string; draft: Offer | null }) {
  const t = useT();
  const [state, action, pending] = useActionState<OfferState, FormData>(offerAction, {});
  const [v, setV] = useState({
    title: draft?.title ?? '',
    start_date: draft?.start_date ?? '',
    salary_amount: draft ? String(draft.salary_amount) : '',
    salary_basis: draft?.salary_basis ?? 'net',
    commission_text: draft?.commission_text ?? '',
    schedule_text: draft?.schedule_text ?? '',
    probation_months: String(draft?.probation_months ?? 3),
    benefits_text: draft?.benefits_text ?? '',
    targets_text: draft?.targets_text ?? '',
    city: draft?.city ?? '',
    workplace: draft?.workplace ?? '',
    expiry_days: '3',
  });
  const field = (k: keyof typeof v) => ({
    id: k,
    name: k,
    value: v[k],
    onChange: (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value })),
  });
  // Sent by hand so that React does not empty the form after a refusal; the pressed button says whether to send.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => action(data));
  };

  return (
    <div className="offer-layout">
      <form onSubmit={submit} className="form panel" noValidate>
        <h2>{t('تفاصيل العرض')}</h2>
        <input type="hidden" name="application_id" value={applicationId} />
        <input type="hidden" name="offer_id" value={draft?.id ?? ''} />
        <div className="fields">
          <div>
            <label htmlFor="title">{t('المسمى')}</label>
            <input {...field('title')} aria-required="true" type="text" maxLength={120} />
          </div>
          <div>
            <label htmlFor="start_date">{t('تاريخ البداية')}</label>
            <input {...field('start_date')} aria-required="true" type="date" dir="ltr" />
          </div>
          <div>
            <label htmlFor="salary_amount">{t('المرتب الشهري (جنيه)')}</label>
            <input {...field('salary_amount')} aria-required="true" type="text" inputMode="numeric" dir="ltr" />
          </div>
          <div>
            <label htmlFor="salary_basis">{t('صافي ولا إجمالي')}</label>
            <select {...field('salary_basis')}>
              <option value="net">{capital(t('صافي'))}</option>
              <option value="gross">{capital(t('إجمالي'))}</option>
            </select>
          </div>
          <div>
            <label htmlFor="city">{t('مدينة الشغل')}</label>
            <input {...field('city')} type="text" maxLength={80} />
          </div>
          <div>
            <label htmlFor="workplace">{t('نظام الحضور')}</label>
            <select {...field('workplace')}>
              <option value="">{t('اختار')}</option>
              <option value="onsite">{t('من مقر الشركة')}</option>
              <option value="hybrid">{t('هجين')}</option>
              <option value="remote">{t('عن بعد')}</option>
            </select>
          </div>
          <div>
            <label htmlFor="schedule_text">{t('نظام العمل والمواعيد')}</label>
            <input
              {...field('schedule_text')}
              aria-required="true"
              type="text"
              maxLength={300}
              placeholder={t('الأحد–الخميس · 9 ص – 5 م')}
            />
          </div>
          <div>
            <label htmlFor="commission_text">{t('العمولة (اختياري)')}</label>
            <input {...field('commission_text')} type="text" maxLength={500} />
          </div>
          <div>
            <label htmlFor="probation_months">{t('فترة التجربة')}</label>
            <select {...field('probation_months')}>
              <option value="3">{t('3 شهور (الحد الأقصى)')}</option>
              <option value="2">{t('شهرين')}</option>
              <option value="1">{t('شهر')}</option>
              <option value="0">{t('من غير تجربة')}</option>
            </select>
          </div>
          <div>
            <label htmlFor="expiry_days">{t('العرض ينتهي بعد')}</label>
            <select {...field('expiry_days')}>
              <option value="3">{t('3 أيام')}</option>
              <option value="5">{t('5 أيام')}</option>
              <option value="7">{t('7 أيام')}</option>
            </select>
          </div>
        </div>
        <label htmlFor="benefits_text">{t('المزايا الإضافية (اختياري)')}</label>
        <textarea {...field('benefits_text')} rows={2} maxLength={1000} />
        <label htmlFor="targets_text">{t('أهداف أول 3 شهور (اختياري)')}</label>
        <textarea {...field('targets_text')} rows={2} maxLength={1000} />
        <p className="caution">{t('خطاب العرض مش عقد عمل. العقد الرسمي مسؤولية الشركة.')}</p>
        {state.error ? (
          <p className="error" role="alert">
            {state.error}
          </p>
        ) : null}
        <button className="button" type="submit" name="intent" value="send" disabled={pending}>
          {t('ابعت العرض')}
        </button>
        <button className="button secondary" type="submit" name="intent" value="save" disabled={pending}>
          {t('احفظ مسودة')}
        </button>
      </form>

      <div className="flex flex-col gap-gutter-md">
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
          aria-label={t('معاينة العرض')}
        >
          <p className="font-label text-label-sm text-light-on-surface-variant">{t('معاينة')}</p>
          <p className="font-title text-title-md text-light-on-surface">{t('أهلا {name}،', { name })}</p>
          <p>
            {t('يسعدنا نعرض عليك وظيفة')} <strong>{v.title || '…'}</strong> {t('بالشروط دي:')}
          </p>
          <ul className="rounded-lg bg-light-surface-container-low p-gutter-md flex flex-col gap-1 font-body text-body-md text-light-on-surface tabular-nums">
            <li>{t('تاريخ البداية: {date}', { date: v.start_date || '…' })}</li>
            <li>
              {t('المرتب: {amount} جنيه {basis}', {
                amount: v.salary_amount || '…',
                basis: v.salary_basis === 'net' ? t('صافي') : t('إجمالي'),
              })}
              {v.commission_text ? ` + ${v.commission_text}` : ''}
            </li>
            <li>{t('المواعيد: {text}', { text: v.schedule_text || '…' })}</li>
            <li>
              {t('فترة التجربة: {text}', {
                text: v.probation_months === '0' ? t('مفيش') : t('{n} شهور', { n: v.probation_months }),
              })}
            </li>
          </ul>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            {t('العرض سار {n} أيام من وقت الإرسال. تقدر تقبله أو تعتذر من اللينك.', { n: v.expiry_days })}
          </p>
        </section>
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-lg text-light-on-surface">{t('بعد القبول، أوتوماتيك')}</h2>
          <ol className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant list-disc ps-5">
            <li>{t('ملف الموظف بيتعمل في «الموظفين الجداد».')}</li>
            <li>{t('قايمة الاستلام بتتجهز من قالب الشركة.')}</li>
            <li>{t('تقييمات يوم 30 و60 و90 بتتجدول.')}</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
