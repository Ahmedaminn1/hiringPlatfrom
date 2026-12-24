import Link from 'next/link';
import { InboxNav } from '../inbox-nav';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { dateLabel, numberLabel, workplaceLabel } from '../../../lib/labels';
import { DECLINE_REASONS, listMyOffers, type MyOffer } from '../../../lib/post-hire';
import { askOfferAction, myOfferAction } from '../profile/offer-actions';
import { getProfile } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('عروضي — وظفني') };
}

const HERE = '/me/offers';

const daysLeft = (iso: string | null) => (iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000)) : 0);

const OFFER_ANSWER: Record<string, string> = {
  accepted: msg('قبلت العرض. مبروك! الشركة هتتواصل معاك بخطوات الاستلام.'),
  declined: msg('سجلنا اعتذارك عن العرض.'),
  expired: msg('العرض ده انتهى. كلم الشركة لو لسه مهتم.'),
  asked: msg('بعتنا سؤالك للشركة. هتشوفه وترد عليك.'),
  question_invalid: msg('اكتب سؤالك في سطر أو اتنين (من 3 لـ 500 حرف).'),
  problem: msg('مقدرناش نسجل ردك. جرب تاني.'),
};
const OFFER_STATUS: Record<string, string> = {
  accepted: msg('قبلت العرض'),
  declined: msg('اعتذرت عن العرض'),
  expired: msg('العرض انتهى'),
  withdrawn: msg('الشركة سحبت العرض'),
};

async function load(token: string) {
  try {
    return unwrapForPage(await getProfile(token), HERE);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

export default async function MyInbox({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireAccessToken(HERE);
  await load(token);
  // Offers the companies sent to this candidate. A failed load only hides the section.
  const offersResult = await listMyOffers(token).catch(() => null);
  const offers: MyOffer[] = offersResult?.ok ? offersResult.data : [];
  const offersFailed = !offersResult?.ok;
  const openOffers = offers.filter((o) => o.status === 'sent');
  const pastOffers = offers.filter((o) => o.status !== 'sent');
  return (
    <main className="stitch flex-1 max-w-4xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <InboxNav current="offers" />
      <header className="pro-title-band flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('العروض الوظيفية')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('راجع تفاصيل المرتب والمزايا لكل عرض رسمي وصلك من الشركات')}
          </p>
        </div>
        {openOffers.length > 0 ? (
          <span className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start tabular-nums">
            {t('عروض بانتظار قرارك: {n}', { n: numberLabel(openOffers.length, loc) })}
          </span>
        ) : null}
      </header>
      <p>
        <Link
          className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
          href="/me/profile"
        >
          {t('→ ملفي')}
        </Link>
      </p>
      {typeof sp.offer === 'string' ? (
        <p
          className={
            sp.offer === 'problem' || sp.offer === 'question_invalid'
              ? 'error'
              : 'rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md'
          }
          role={sp.offer === 'problem' || sp.offer === 'question_invalid' ? 'alert' : 'status'}
        >
          {t(OFFER_ANSWER[sp.offer] ?? OFFER_ANSWER.problem ?? '')}
        </p>
      ) : null}
      <h2 id="offers" className="font-headline text-headline-md text-light-on-surface flex items-center gap-gutter-sm">
        {t('عروض الشغل')}
        {openOffers.length > 0 ? (
          <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            {numberLabel(openOffers.length, loc)}
          </span>
        ) : null}
      </h2>
      {offersFailed ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل العروض دلوقتي. جرب تاني.')}
        </p>
      ) : null}
      {openOffers.length === 0 ? (
        <p className="rounded-lg border border-light-outline-variant p-gutter-lg text-light-on-surface-variant">
          {t('لسه مفيش عروض مستنية ردك. لما شركة تبعتلك عرض هيظهر هنا وتقبله أو تعتذر عنه.')}
        </p>
      ) : null}
      {openOffers.map((o) => (
        <section
          key={o.id}
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md border-light-primary"
          aria-labelledby={`offer-${o.id}`}
        >
          <div className="flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span
                aria-hidden="true"
                className="w-12 h-12 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-md shrink-0"
              >
                {o.company_name.trim().charAt(0).toUpperCase()}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h2 id={`offer-${o.id}`} className="font-headline text-headline-md text-light-on-surface">
                    {o.title}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {t('عرض شغل')}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  <bdi>{o.company_name}</bdi>
                  {[
                    o.city && o.workplace
                      ? `${o.city} (${t(workplaceLabel(o.workplace))})`
                      : (o.city ?? (o.workplace ? t(workplaceLabel(o.workplace)) : null)),
                    t('البداية: {date}', { date: dateLabel(o.start_date, loc) ?? '' }),
                  ]
                    .filter(Boolean)
                    .map((x) => ` • ${x}`)}
                </p>
              </div>
            </div>
            <div className="sm:text-end">
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {t(o.salary_basis === 'gross' ? 'إجمالي شهري' : 'صافي شهري')}
              </p>
              <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                {numberLabel(o.salary_amount, loc)} {t('ج.م')}
              </p>
              {o.commission_text ? <p className="font-label text-label-sm text-light-on-surface-variant">+ {o.commission_text}</p> : null}
            </div>
          </div>
          <dl className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">{t('نظام العمل')}</dt>
              <dd className="font-label text-label-md text-light-on-surface">
                {o.schedule_text}
                <span className="block text-light-on-surface-variant">
                  {o.probation_months ? t('فترة تجربة {n} شهور', { n: numberLabel(o.probation_months, loc) }) : t('من غير فترة تجربة')}
                </span>
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">{t('المزايا الإضافية')}</dt>
              <dd className="font-label text-label-md text-light-on-surface">{o.benefits_text || '—'}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">{t('صلاحية العرض')}</dt>
              <dd className={`font-label text-label-md ${daysLeft(o.expires_at) <= 2 ? 'text-light-error' : 'text-light-on-surface'}`}>
                {o.expires_at
                  ? daysLeft(o.expires_at) <= 0
                    ? t('ينتهي النهارده')
                    : t('ينتهي خلال {n} أيام', { n: numberLabel(daysLeft(o.expires_at), loc) })
                  : '—'}
              </dd>
            </div>
          </dl>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            {t('خطاب العرض مش عقد عمل. العقد الرسمي بيتعمل مع الشركة.')}
          </p>
          <form action={myOfferAction} className="form">
            <input type="hidden" name="offer" value={o.id} />
            <input type="hidden" name="answer" value="accept" />
            <button className="button" type="submit">
              {t('أقبل العرض')}
            </button>
          </form>
          <details className="border-t border-light-outline-variant pt-gutter-sm">
            <summary className="cursor-pointer min-h-[44px] inline-flex items-center font-label text-label-md text-light-primary">
              {t('طلب تعديل أو استفسار')}
            </summary>
            <form action={askOfferAction} className="form">
              <input type="hidden" name="offer" value={o.id} />
              <label htmlFor={`q-${o.id}`}>{t('سؤالك أو التعديل اللي عايزه')}</label>
              <textarea id={`q-${o.id}`} name="question" rows={3} minLength={3} maxLength={500} required />
              <button className="button secondary" type="submit">
                {t('ابعت للشركة')}
              </button>
            </form>
          </details>
          <details className="border-t border-light-outline-variant pt-gutter-sm">
            <summary className="cursor-pointer min-h-[44px] inline-flex items-center font-label text-label-md text-light-primary">
              {t('أعتذر عن العرض')}
            </summary>
            <form action={myOfferAction} className="form">
              <input type="hidden" name="offer" value={o.id} />
              <input type="hidden" name="answer" value="decline" />
              <label htmlFor={`reason-${o.id}`}>{t('السبب (اختياري)')}</label>
              <select id={`reason-${o.id}`} name="reason" defaultValue="">
                <option value="">{t('من غير سبب')}</option>
                {Object.entries(DECLINE_REASONS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <button className="button secondary" type="submit">
                {t('أيوه، أعتذر')}
              </button>
            </form>
          </details>
        </section>
      ))}
      {pastOffers.length > 0 ? (
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          aria-labelledby="past-offers"
        >
          <h2 id="past-offers" className="font-headline text-headline-md text-light-on-surface">
            {t('عروض سابقة')}
          </h2>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {pastOffers.map((o) => (
              <li key={o.id} className="py-3 flex flex-col gap-1">
                <h3 className="font-title text-title-md text-light-on-surface">{o.title}</h3>
                <p className="text-body-md text-light-on-surface-variant">
                  <bdi>{o.company_name}</bdi>
                </p>
                <p className="font-label text-label-sm text-light-secondary">{t(OFFER_STATUS[o.status] ?? o.status)}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
