import { Named, OwnText } from '../../../../own-text';
import { msg } from '../../../../../lib/i18n/lang';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError } from '../../../../../lib/api';
import { getApplicationForCompany, unwrapForCompanyPage } from '../../../../../lib/company';
import { dateLabel, numberLabel, workplaceLabel } from '../../../../../lib/labels';
import { BASIS, listOfferQuestions, listOffers, type Offer } from '../../../../../lib/post-hire';
import { requireStaffToken } from '../../../../../lib/staff-session';
import { withdrawOfferAction } from './actions';
import { OfferForm } from './offer-form';
import { getLangAndT } from '../../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('خطاب العرض — وظفني') };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUS: Record<Offer['status'], string> = {
  draft: msg('مسودة'),
  sent: msg('اتبعت، مستنيين الرد'),
  accepted: msg('المرشح قبل العرض'),
  declined: msg('المرشح اعتذر'),
  expired: msg('انتهى من غير رد'),
  withdrawn: msg('اتسحب'),
};

export default async function OfferPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const sp = await searchParams;
  const here = `/employer/applications/${id}/offer`;
  const token = await requireStaffToken(here);
  const application = unwrapForCompanyPage(await getApplicationForCompany(id, token), here);

  let offers: Offer[] | null = null;
  try {
    offers = unwrapForCompanyPage(await listOffers(id, token), here);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  // One offer is open at a time; a closed one leaves room for a new one.
  const open = offers?.find((o) => ['draft', 'sent', 'accepted'].includes(o.status)) ?? null;
  const past = offers?.filter((o) => o !== open) ?? [];
  const questionsResult = open && open.status === 'sent' ? await listOfferQuestions(open.id, token).catch(() => null) : null;
  const questions = questionsResult?.ok ? questionsResult.data : [];

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href={`/employer/applications/${id}`}>{t('→ ملف المتقدم')}</Link>
      </p>
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">
        <Named text={t('خطاب عرض — {name}', { name: application.candidate_display_name })} name={application.candidate_display_name} />
      </h1>
      {sp.saved ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('حفظنا المسودة.')}
        </p>
      ) : null}
      {sp.sent ? (
        <p className={sp.sent === 'nosms' ? 'error' : 'notice'} role="status">
          {sp.sent === 'nosms'
            ? t('العرض اتسجل بس الرسالة ماراحتش. اسحبه وابعته تاني.')
            : t('العرض ظهر في ملف المرشح على وظفني، وهيشوفه ويرد عليه من هناك.')}
        </p>
      ) : null}
      {sp.withdrawn ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('سحبنا العرض.')}
        </p>
      ) : null}
      {sp.problem ? (
        <p className="error" role="alert">
          {t('مقدرناش نكمل. جرب تاني.')}
        </p>
      ) : null}

      {!offers ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل العرض دلوقتي. جرب تاني.')}
        </p>
      ) : !open || open.status === 'draft' ? (
        <OfferForm key={open?.id ?? 'new'} applicationId={id} name={application.candidate_display_name} draft={open} />
      ) : (
        <section className="panel">
          <div className="row-head">
            <h2 dir="auto" className="font-title text-title-lg text-light-on-surface">
              {open.title}
            </h2>
            <span className="pill on">{t(STATUS[open.status])}</span>
          </div>
          <ul className="terms">
            <li>{t('البداية: {date}', { date: dateLabel(open.start_date, loc) ?? '' })}</li>
            <li>
              {t('المرتب: {amount} جنيه ({basis})', {
                amount: numberLabel(open.salary_amount, loc),
                basis: t(BASIS[open.salary_basis] ?? ''),
              })}
            </li>
            {open.city || open.workplace ? (
              <li>
                {t('المكان: {text}', {
                  text: [open.city, open.workplace ? t(workplaceLabel(open.workplace)) : null].filter(Boolean).join(' • '),
                })}
              </li>
            ) : null}
            <li>{t('المواعيد: {text}', { text: open.schedule_text })}</li>
            {open.status === 'sent' && open.expires_at ? (
              <li>{t('العرض سار لحد {date}', { date: dateLabel(open.expires_at, loc) ?? '' })}</li>
            ) : null}
          </ul>
          {questions.length ? (
            <section aria-labelledby="questions-h" className="flex flex-col gap-gutter-sm">
              <h3 id="questions-h" className="font-title text-title-md text-light-on-surface">
                {t('أسئلة المرشح على العرض')}
              </h3>
              <ul className="flex flex-col divide-y divide-light-outline-variant">
                {questions.map((q) => (
                  <li key={q.id} className="py-3">
                    <OwnText text={q.body} />
                    <p className="font-label text-label-sm text-light-on-surface-variant">{dateLabel(q.created_at, loc)}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {open.status === 'sent' ? (
            <details className="withdraw">
              <summary>{t('سحب العرض')}</summary>
              <form action={withdrawOfferAction}>
                <input type="hidden" name="application_id" value={id} />
                <input type="hidden" name="offer_id" value={open.id} />
                <button className="button secondary" type="submit">
                  {t('أيوه، اسحب العرض')}
                </button>
              </form>
            </details>
          ) : null}
        </section>
      )}

      {past.length ? (
        <section className="panel" aria-labelledby="past">
          <h2 id="past" className="font-title text-title-lg text-light-on-surface">
            {t('عروض سابقة')}
          </h2>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {past.map((o) => (
              <li key={o.id}>
                {o.title} — {t(STATUS[o.status])}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
