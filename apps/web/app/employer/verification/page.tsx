import Link from 'next/link';
import { getSubscription, getVerification, loadForPage } from '../../../lib/company';
import { DOCUMENT_STATUS, DOCUMENT_TYPES } from '../../../lib/documents';
import { dateLabel, numberLabel, subscriptionStatusLabel, verificationLabel } from '../../../lib/labels';
import { Flash, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { requestVerificationAction } from '../account-actions';
import { UploadForm } from './upload-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('التوثيق — وظفني') };
}

const REQUIRED = ['commercial_register', 'tax_card'];

export default async function VerificationPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/verification';
  const token = await requireStaffToken(here);
  const { data: v, forbidden } = await loadForPage(getVerification(token), here);
  const sp = await searchParams;
  const sub = (await loadForPage(getSubscription(token), here)).data;
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('توثيق الشركة')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">{t('حالة التوثيق القانوني وباقة النشر الحالية')}</p>
      <Flash sp={sp} done={{ requested: t('بعتنا طلب التوثيق للمراجعة.') }} />
      {!v ? (
        <Unavailable here={here} forbidden={forbidden} what={t('حالة التوثيق')} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          <section className="rounded-xl bg-light-primary text-light-on-primary p-gutter-lg flex flex-col gap-gutter-sm">
            <p className="font-label text-label-md">{t('حالة التوثيق')}</p>
            <p className="font-headline text-headline-md !text-white">{t(verificationLabel(v.verification))}</p>
            {v.expires_at ? (
              <p className="font-label text-label-sm text-light-secondary-container">
                {t('التوثيق ساري لحد {date}.', { date: dateLabel(v.expires_at, loc) ?? '' })}
              </p>
            ) : null}
          </section>
          {sub ? (
            <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <p className="font-label text-label-md text-light-on-surface-variant">{t('الباقة الحالية')}</p>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {t(sub.plan.name_ar)} — {t(subscriptionStatusLabel(sub.status))}
              </h2>
              {sub.plan.max_open_jobs !== undefined ? (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t('وظايف مفتوحة: {n}', { n: numberLabel(sub.plan.max_open_jobs, loc) })}
                </p>
              ) : null}
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {t('الفترة بتخلص: {date}', { date: dateLabel(sub.current_period_end, loc) ?? '' })}
              </p>
              <Link
                href="/employer/subscription"
                className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
              >
                {t('إدارة الاشتراك')}
              </Link>
            </section>
          ) : null}
          <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
            <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">{t('المستندات')}</h2>
              {v.documents.length === 0 ? (
                <p className="text-light-on-surface-variant">
                  {t('لسه مفيش مستندات مرفوعة. ارفع السجل التجاري والبطاقة الضريبية وبعدها اطلب التوثيق.')}
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-light-outline-variant">
                  {v.documents.map((d) => (
                    <li key={d.doc_type} className="py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface">{t(DOCUMENT_TYPES[d.doc_type] ?? d.doc_type)}</span>
                      <span className="font-label text-label-md text-light-on-surface-variant">
                        {t(DOCUMENT_STATUS[d.status] ?? d.status)} — {dateLabel(d.uploaded_at, loc)}
                        {d.note ? ` — ${d.note}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            {v.verification === 'pending' ? null : (
              <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                {REQUIRED.map((doc) => (
                  <UploadForm key={doc} docType={doc} label={t(DOCUMENT_TYPES[doc] ?? doc)} />
                ))}
              </section>
            )}
            {['not_submitted', 'needs_correction', 'rejected'].includes(v.verification) ? (
              <form action={requestVerificationAction}>
                <button className="button" type="submit">
                  {t('اطلب التوثيق')}
                </button>
              </form>
            ) : null}
          </div>
        </div>
      )}
    </main>
  );
}
