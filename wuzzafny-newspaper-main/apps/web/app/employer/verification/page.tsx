import { getVerification, loadForPage } from '../../../lib/company';
import { DOCUMENT_STATUS, DOCUMENT_TYPES } from '../../../lib/documents';
import { dateLabel, verificationLabel } from '../../../lib/labels';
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
  return (
    <main>
      <h1>{t('توثيق الشركة')}</h1>
      <Flash sp={sp} done={{ requested: t('بعتنا طلب التوثيق للمراجعة.') }} />
      {!v ? (
        <Unavailable here={here} forbidden={forbidden} what={t('حالة التوثيق')} />
      ) : (
        <>
          <p className="status">{t(verificationLabel(v.verification))}</p>
          {v.expires_at ? <p>{t('التوثيق ساري لحد {date}.', { date: dateLabel(v.expires_at, loc) ?? '' })}</p> : null}
          <h2>{t('المستندات')}</h2>
          {v.documents.length === 0 ? (
            <p>{t('لسه مفيش مستندات مرفوعة. ارفع السجل التجاري والبطاقة الضريبية وبعدها اطلب التوثيق.')}</p>
          ) : (
            <ul>
              {v.documents.map((d) => (
                <li key={d.doc_type}>
                  {t(DOCUMENT_TYPES[d.doc_type] ?? d.doc_type)}: {t(DOCUMENT_STATUS[d.status] ?? d.status)} —{' '}
                  {dateLabel(d.uploaded_at, loc)}
                  {d.note ? ` — ${d.note}` : ''}
                </li>
              ))}
            </ul>
          )}
          {v.verification === 'pending'
            ? null
            : REQUIRED.map((doc) => <UploadForm key={doc} docType={doc} label={t(DOCUMENT_TYPES[doc] ?? doc)} />)}
          {['not_submitted', 'needs_correction', 'rejected'].includes(v.verification) ? (
            <form action={requestVerificationAction}>
              <button className="button" type="submit">
                {t('اطلب التوثيق')}
              </button>
            </form>
          ) : null}
        </>
      )}
    </main>
  );
}
