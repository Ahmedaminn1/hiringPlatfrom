import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { BASIS, DECLINE_REASONS, listMyOffers, type MyOffer } from '../../../lib/post-hire';
import { myOfferAction } from '../profile/offer-actions';
import { myAbsenceAction, myInterviewAction } from '../profile/interview-actions';
import { ABSENCE_RESPONSES, listMyAbsences, listMyInterviews, type MyAbsence, type MyInterview } from '../../../lib/links';
import { absenceResponseLabel, candidateDateTimeLabel, candidateInterviewStatusLabel, slotLabel } from '../../../lib/labels';
import { getProfile } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { InterviewDetails } from '../../interview-details';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('عروضي ومقابلاتي — وظفني') };
}

const HERE = '/me/offers';

const IV_ANSWER: Record<string, string> = {
  confirm: msg('الميعاد اتأكد. الشركة اتبلّغت.'),
  reschedule: msg('بلّغنا الشركة إن الميعاد مش مناسب. هيبعتولك ميعاد جديد لو اتفق.'),
  decline: msg('سجّلنا اعتذارك عن المقابلة. الشركة اتبلّغت.'),
  apologize: msg('سجّلنا اعتذارك عن المقابلة. الشركة اتبلّغت.'),
  absence_done: msg('ردّك اتسجّل. شكرًا.'),
  choose_slot: msg('اختار ميعاد الأول.'),
  choose_response: msg('اختار إيه اللي حصل.'),
  confirm_deadline_passed: msg('آخر ميعاد للتأكيد عدّى.'),
  slot_passed: msg('الميعاد ده عدّى. اختار ميعاد تاني.'),
  interview_not_open: msg('المقابلة دي مابقتش مفتوحة للتعديل.'),
  invalid_slot: msg('اختار ميعاد من المواعيد المعروضة.'),
  apology_window_closed: msg('الاعتذار متاح لحد ساعتين قبل المقابلة. كلّم الشركة مباشرة.'),
  note_too_long: msg('الملاحظة طويلة أوي (500 حرف بالكتير).'),
  already_answered: msg('رديت على ده قبل كده.'),
  response_window_closed: msg('الوقت المتاح للرد خلص.'),
  problem: msg('حصل خطأ ومقدرناش نكمّل. جرّب تاني.'),
};
const IV_OK = new Set(['confirm', 'reschedule', 'decline', 'apologize', 'absence_done']);
const OFFER_ANSWER: Record<string, string> = {
  accepted: msg('قبلت العرض. مبروك! الشركة هتتواصل معاك بخطوات الاستلام.'),
  declined: msg('سجّلنا اعتذارك عن العرض.'),
  expired: msg('العرض ده انتهى. كلّم الشركة لو لسه مهتم.'),
  problem: msg('مقدرناش نسجّل ردك. جرّب تاني.'),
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
  const interviewsResult = await listMyInterviews(token).catch(() => null);
  const interviews: MyInterview[] = interviewsResult?.ok ? interviewsResult.data : [];
  const openInterviews = interviews.filter(
    (i) => i.open && (i.status === 'proposed' || i.status === 'reschedule_requested' || i.status === 'confirmed'),
  );
  const pastInterviews = interviews.filter((i) => !openInterviews.includes(i));
  const absencesResult = await listMyAbsences(token).catch(() => null);
  const absences: MyAbsence[] = absencesResult?.ok ? absencesResult.data : [];
  const openAbsences = absences.filter((a) => a.open);
  const openOffers = offers.filter((o) => o.status === 'sent');
  const pastOffers = offers.filter((o) => o.status !== 'sent');
  return (
    <main className="stitch flex-1 max-w-4xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('عروضي ومقابلاتي')}</h1>
      <p>
        <Link
          className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
          href="/me/profile"
        >
          {t('← ملفي')}
        </Link>
      </p>
      {typeof sp.offer === 'string' ? (
        <p
          className={
            sp.offer === 'problem' ? 'error' : 'rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md'
          }
          role={sp.offer === 'problem' ? 'alert' : 'status'}
        >
          {t(OFFER_ANSWER[sp.offer] ?? OFFER_ANSWER.problem ?? '')}
        </p>
      ) : null}
      <h2 id="offers" className="font-headline text-headline-md text-light-on-surface flex items-center gap-gutter-sm">
        {t('عروض الشغل')}
        {openOffers.length > 0 ? (
          <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            {openOffers.length}
          </span>
        ) : null}
      </h2>
      {openOffers.length === 0 ? (
        <p className="rounded-lg border border-light-outline-variant p-gutter-lg text-light-on-surface-variant">
          {t('لسه مفيش عروض مستنية ردّك. لما شركة تبعتلك عرض هيظهر هنا وتقبله أو تعتذر عنه.')}
        </p>
      ) : null}
      {openOffers.map((o) => (
        <section
          key={o.id}
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md border-light-primary"
          aria-labelledby={`offer-${o.id}`}
        >
          <p className="font-label text-label-md text-light-secondary">
            {t('عرض شغل')}
            {o.expires_at ? ` · ${t('ينتهي {date}', { date: dateLabel(o.expires_at, loc) ?? '' })}` : ''}
          </p>
          <h2 id={`offer-${o.id}`} className="font-headline text-headline-md text-light-on-surface">
            {o.title}
          </h2>
          <ul className="flex flex-col gap-1 font-body text-body-md text-light-on-surface">
            <li>{o.company_name}</li>
            <li>{t('البداية: {date}', { date: dateLabel(o.start_date, loc) ?? '' })}</li>
            <li>
              {t('المرتب: {amount} جنيه ({basis})', {
                amount: numberLabel(o.salary_amount, loc),
                basis: t(BASIS[o.salary_basis] ?? ''),
              })}
              {o.commission_text ? ` + ${o.commission_text}` : ''}
            </li>
            <li>{o.schedule_text}</li>
            <li>{o.probation_months ? `فترة تجربة ${numberLabel(o.probation_months, loc)} شهور` : t('من غير فترة تجربة')}</li>
            {o.benefits_text ? <li>{o.benefits_text}</li> : null}
          </ul>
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
                <p className="text-body-md text-light-on-surface-variant">{o.company_name}</p>
                <p className="font-label text-label-sm text-light-secondary">{t(OFFER_STATUS[o.status] ?? o.status)}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {typeof sp.iv === 'string' ? (
        <p
          className={IV_OK.has(sp.iv) ? 'rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md' : 'error'}
          role={IV_OK.has(sp.iv) ? 'status' : 'alert'}
        >
          {t(IV_ANSWER[sp.iv] ?? IV_ANSWER.problem ?? '')}
        </p>
      ) : null}
      <h2 id="interviews" className="font-headline text-headline-md text-light-on-surface flex items-center gap-gutter-sm">
        {t('المقابلات')}
        {openInterviews.length + openAbsences.length > 0 ? (
          <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
            {openInterviews.length + openAbsences.length}
          </span>
        ) : null}
      </h2>
      {openInterviews.length + openAbsences.length === 0 ? (
        <p className="rounded-lg border border-light-outline-variant p-gutter-lg text-light-on-surface-variant">
          {t('لسه مفيش مقابلات مستنية ردّك. لما شركة تقترح مواعيد هتظهر هنا وتختار منها.')}
        </p>
      ) : null}
      {openInterviews.map((iv) => {
        const choosing = iv.status === 'proposed' || iv.status === 'reschedule_requested';
        return (
          <section
            key={iv.id}
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md border-light-primary"
            aria-labelledby={`iv-${iv.id}`}
          >
            <p className="font-label text-label-md text-light-secondary">
              {t('مقابلة')} · {t(candidateInterviewStatusLabel(iv.status))}
            </p>
            <h2 id={`iv-${iv.id}`} className="font-headline text-headline-md text-light-on-surface">
              {t('مقابلة: {title}', { title: iv.job_title })}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{iv.company_name}</p>
            <dl className="facts-list">
              <InterviewDetails iv={iv} t={t} />
              {iv.status === 'confirmed' && iv.scheduled ? (
                <div>
                  <dt>{t('الميعاد المتأكد')}</dt>
                  <dd>{slotLabel(iv.scheduled, loc)}</dd>
                </div>
              ) : null}
              {choosing && iv.confirm_deadline ? (
                <div>
                  <dt>{t('آخر ميعاد للتأكيد')}</dt>
                  <dd>{candidateDateTimeLabel(iv.confirm_deadline, loc)}</dd>
                </div>
              ) : null}
            </dl>
            {choosing ? (
              <>
                {iv.status === 'reschedule_requested' ? (
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    {t('طلبت ميعاد تاني والشركة اتبلّغت. لسه تقدر تختار واحد من المواعيد دي.')}
                  </p>
                ) : null}
                <form action={myInterviewAction} className="form" noValidate>
                  <input type="hidden" name="interview" value={iv.id} />
                  <input type="hidden" name="kind" value="confirm" />
                  <fieldset>
                    <legend>{t('اختار ميعاد')}</legend>
                    <div className="choices stacked">
                      {iv.slots.map((s, i) => (
                        <label key={`${s.start}-${i}`} className="choice">
                          <input type="radio" name="slot" value={i} defaultChecked={iv.slots.length === 1} /> {slotLabel(s, loc)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <button className="button" type="submit">
                    {t('أكّد الميعاد')}
                  </button>
                </form>
                {iv.status === 'proposed' ? (
                  <details className="border-t border-light-outline-variant pt-gutter-sm">
                    <summary className="cursor-pointer min-h-[44px] inline-flex items-center font-label text-label-md text-light-primary">
                      {t('الميعاد مش مناسب')}
                    </summary>
                    <form action={myInterviewAction} className="form" noValidate>
                      <input type="hidden" name="interview" value={iv.id} />
                      <input type="hidden" name="kind" value="reschedule" />
                      <label htmlFor={`sug-${iv.id}`}>{t('ميعاد يناسبك (اختياري)')}</label>
                      <textarea id={`sug-${iv.id}`} name="text" rows={3} maxLength={500} />
                      <button className="button secondary" type="submit">
                        {t('ابعت للشركة')}
                      </button>
                    </form>
                  </details>
                ) : null}
              </>
            ) : null}
            {choosing || iv.can_apologize ? (
              <details className="border-t border-light-outline-variant pt-gutter-sm">
                <summary className="cursor-pointer min-h-[44px] inline-flex items-center font-label text-label-md text-light-primary">
                  {t('مش هقدر أحضر')}
                </summary>
                <form action={myInterviewAction} className="form" noValidate>
                  <input type="hidden" name="interview" value={iv.id} />
                  <input type="hidden" name="kind" value="decline" />
                  <p>{t('لو اعتذرت، الشركة هتتبلّغ والمقابلة هتتلغي. متأكد؟')}</p>
                  <label htmlFor={`dec-${iv.id}`}>{t('السبب (اختياري)')}</label>
                  <textarea id={`dec-${iv.id}`} name="text" rows={3} maxLength={500} />
                  <button className="button secondary" type="submit">
                    {t('أيوه، هعتذر')}
                  </button>
                </form>
              </details>
            ) : null}
          </section>
        );
      })}
      {openAbsences.map((a) => (
        <section
          key={a.id}
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md border-light-primary"
          aria-labelledby={`ab-${a.id}`}
        >
          <h2 id={`ab-${a.id}`} className="font-headline text-headline-md text-light-on-surface">
            {t('الشركة سجلت إنك ماحضرتش المقابلة')}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {a.job_title} — {a.company_name}
          </p>
          <p className="font-label text-label-sm text-light-on-surface-variant">
            {t('ردّك مش هيأثر على حصة التقديم.')}
            {a.response_due_at ? ` ${t('آخر ميعاد للرد: {date}', { date: candidateDateTimeLabel(a.response_due_at, loc) ?? '' })}` : ''}
          </p>
          <form action={myAbsenceAction} className="form" noValidate>
            <input type="hidden" name="absence" value={a.id} />
            <fieldset>
              <legend>{t('إيه اللي حصل؟')}</legend>
              <div className="choices stacked">
                {ABSENCE_RESPONSES.map((r) => (
                  <label key={r} className="choice">
                    <input type="radio" name="response" value={r} /> {t(absenceResponseLabel(r))}
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor={`note-${a.id}`}>{t('ملاحظة (اختياري)')}</label>
            <textarea id={`note-${a.id}`} name="note" rows={3} maxLength={500} />
            <button className="button" type="submit">
              {t('ابعت ردّي')}
            </button>
          </form>
        </section>
      ))}
      {pastInterviews.length > 0 ? (
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          aria-labelledby="past-interviews"
        >
          <h2 id="past-interviews" className="font-headline text-headline-md text-light-on-surface">
            {t('مقابلات سابقة')}
          </h2>
          <ul className="flex flex-col divide-y divide-light-outline-variant">
            {pastInterviews.map((iv) => (
              <li key={iv.id} className="py-3 flex flex-col gap-1">
                <h3 className="font-title text-title-md text-light-on-surface">{iv.job_title}</h3>
                <p className="text-body-md text-light-on-surface-variant">{iv.company_name}</p>
                <p className="font-label text-label-sm text-light-secondary">{t(candidateInterviewStatusLabel(iv.status))}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
