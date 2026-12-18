import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { listMyApplications, unwrapForPage } from '../../../lib/candidate';
import { FACT_STATUS, FACT_TYPES, JOB_SEARCH } from '../../../lib/labels';
import { getMyCv } from '../../../lib/cv';
import { APPLICATION_STATUS, myInternApplications, myPlacements, PLACEMENT_STATUS } from '../../../lib/internships';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { Progress } from '../applications/progress';
import { BASIS, DECLINE_REASONS, listMyOffers, type MyOffer } from '../../../lib/post-hire';
import { myOfferAction } from './offer-actions';
import { myAbsenceAction, myInterviewAction } from './interview-actions';
import { ABSENCE_RESPONSES, listMyAbsences, listMyInterviews, type MyAbsence, type MyInterview } from '../../../lib/links';
import { absenceResponseLabel, candidateDateTimeLabel, candidateInterviewStatusLabel, slotLabel } from '../../../lib/labels';
import { getProfile, type Fact } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { ExperienceSection } from './experience-section';
import { factAction } from './actions';
import { CvBox } from './cv-box';
import { JobAlertsBox } from './job-alerts-box';
import { getJobAlerts } from '../../../lib/job-alerts';
import { ProfileForm } from './profile-form';
import { InterviewDetails } from '../../interview-details';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('ملفي — وظفني') };
}

const HERE = '/me/profile';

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

const text = (f: Fact) =>
  Object.values(f.value)
    .filter((v) => typeof v === 'string' || typeof v === 'number')
    .join(' — ');

async function load(token: string) {
  try {
    return unwrapForPage(await getProfile(token), HERE);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

export default async function MyProfile({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireAccessToken(HERE);
  const profile = await load(token);
  const cv = await getMyCv(token).catch(() => null);
  const alerts = await getJobAlerts(token).catch(() => null);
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
  // What is still missing from the profile strength: the same five fields and one confirmed work experience the API counts.
  const missing = profile
    ? [
        !profile.full_name ? t('الاسم') : null,
        !profile.city ? t('المدينة') : null,
        !profile.area ? t('المنطقة') : null,
        !profile.job_search_status ? t('حالة البحث عن شغل') : null,
        !profile.email ? t('الإيميل') : null,
      ].filter((v): v is string => v !== null)
    : [];
  const needsConfirmedFact = profile
    ? !profile.facts.some(
        (f) => f.fact_type === 'experience' && ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status),
      )
    : false;
  const openOffers = offers.filter((o) => o.status === 'sent');
  const pastOffers = offers.filter((o) => o.status !== 'sent');
  // What the candidate applied for and how far each got. A failed load only hides that section.
  const applied = await listMyApplications(token).catch(() => null);
  const applications = applied?.ok ? applied.data : null;
  const [internApps, placed] = await Promise.all([myInternApplications(token).catch(() => null), myPlacements(token).catch(() => null)]);
  const internApplications = internApps?.ok ? internApps.data : [];
  const placements = placed?.ok ? placed.data : [];
  return (
    <main className="wide">
      <h1>{t('ملفي')}</h1>
      {sp.problem ? (
        <p className="error" role="alert">
          {t('مقدرناش ننفّذ الخطوة. جرّب تاني.')}
        </p>
      ) : null}
      {!profile ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <div className="split">
          <div className="split-side">
            <section className="panel">
              <h2>{t('قوة البروفايل')}</h2>
              <p>{t('ملفك مكتمل بنسبة {pct}%.', { pct: numberLabel(profile.completeness_pct, loc) })}</p>
              <progress value={profile.completeness_pct} max={100} aria-label={t('اكتمال الملف')} />
              {missing.length > 0 || needsConfirmedFact ? (
                <>
                  <p>{t('الناقص في ملفك:')}</p>
                  <ul className="missing-list">
                    {missing.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                    {needsConfirmedFact ? <li>{t('خبرة عملية واحدة على الأقل')}</li> : null}
                  </ul>
                  <a className="button" href={missing.length > 0 ? '#basic-details' : '#experience'}>
                    {t('كمّل بياناتك')}
                  </a>
                </>
              ) : (
                <p className="hint">{t('ملفك مكتمل. تمام كده.')}</p>
              )}
              <p className="hint">
                {t('رقمك:')} <span dir="ltr">{profile.phone_e164}</span>
              </p>
            </section>
            <section className="panel">
              <ul className="rows">
                <li>
                  <Link href="/me/applications">{t('كل طلباتي')}</Link>
                </li>
                <li>
                  <Link href="/me/internships">{t('تدريبي')}</Link>
                </li>
                <li>
                  <Link href="/me/onboarding">{t('استلامي')}</Link>
                </li>
                <li>
                  <Link href="/me/account?reset=1">{t('تغيير الباسورد')}</Link>
                </li>
                <li>
                  <Link href="/me/privacy">{t('موافقاتي وبياناتي')}</Link>
                </li>
              </ul>
            </section>
          </div>
          <div className="split-main">
            <section className="panel profile-head" id="basic-details" aria-label={t('ملفي')}>
              <span className="avatar profile-avatar" aria-hidden="true">
                {profile.full_name.trim().charAt(0)}
              </span>
              <div className="profile-head-text">
                <h2>{profile.full_name}</h2>
                <p className="hint">{[profile.area, profile.city].filter(Boolean).join('، ') || t('لسه مضفتش مدينتك')}</p>
                {profile.job_search_status && JOB_SEARCH[profile.job_search_status] ? (
                  <span className="status-chip">{t(JOB_SEARCH[profile.job_search_status] as string)}</span>
                ) : null}
              </div>
              <details className="profile-edit-form" open={missing.length > 0}>
                <summary>{t('عدّل بياناتك')}</summary>
                <ProfileForm profile={profile} />
              </details>
              <details className="contact-info" open>
                <summary>
                  {t('بيانات التواصل')}
                  <span className="status-chip muted">{t('الشركات اللي بتقدّم عليها بس بتشوفها')}</span>
                </summary>
                <dl className="kv">
                  <dt>{t('الموبايل')}</dt>
                  <dd dir="ltr">{profile.phone_e164}</dd>
                  <dt>{t('الإيميل')}</dt>
                  <dd dir="ltr">{profile.email ?? '—'}</dd>
                  <dt>{t('السيرة الذاتية (CV)')}</dt>
                  <dd>
                    {cv?.ok && cv.data.has_cv ? t('مرفوعة') : t('لسه ما رفعتش.')}{' '}
                    <a href="#cv">{cv?.ok && cv.data.has_cv ? t('استبدلها') : t('ارفعها')}</a>
                  </dd>
                  <dt>{t('الـ CV من ملفك')}</dt>
                  <dd>
                    <Link href="/me/cv">{t('اعمل CV من بياناتك')}</Link>
                  </dd>
                </dl>
                <h3 className="kv-title">{t('معلومات عامة')}</h3>
                <dl className="kv">
                  <dt>{t('المدينة')}</dt>
                  <dd>{profile.city ?? '—'}</dd>
                  <dt>{t('المنطقة')}</dt>
                  <dd>{profile.area ?? '—'}</dd>
                  <dt>{t('حالة البحث عن شغل')}</dt>
                  <dd>
                    {profile.job_search_status && JOB_SEARCH[profile.job_search_status]
                      ? t(JOB_SEARCH[profile.job_search_status] as string)
                      : '—'}
                  </dd>
                </dl>
              </details>
            </section>
            {openOffers.length + openInterviews.length + openAbsences.length > 0 ? (
              <div className="inbox-banner">
                <span>{t('مستنيّك ردّك:')}</span>
                {openOffers.length > 0 ? <a href="#offers">{t('{n} عرض شغل ←', { n: numberLabel(openOffers.length, loc) })}</a> : null}
                {openInterviews.length > 0 ? (
                  <a href="#interviews">{t('{n} مقابلة ←', { n: numberLabel(openInterviews.length, loc) })}</a>
                ) : null}
                {openAbsences.length > 0 ? <a href="#interviews">{t('رد على مقابلة ماحضرتهاش ←')}</a> : null}
              </div>
            ) : null}
            {typeof sp.offer === 'string' ? (
              <p className={sp.offer === 'problem' ? 'error' : 'notice'} role={sp.offer === 'problem' ? 'alert' : 'status'}>
                {t(OFFER_ANSWER[sp.offer] ?? OFFER_ANSWER.problem ?? '')}
              </p>
            ) : null}
            <h2 id="offers" className="inbox-h">
              {t('عروض الشغل')}
              {openOffers.length > 0 ? <span className="acct-count">{openOffers.length}</span> : null}
            </h2>
            {openOffers.length === 0 ? (
              <p className="inbox-empty">{t('لسه مفيش عروض مستنية ردّك. لما شركة تبعتلك عرض هيظهر هنا وتقبله أو تعتذر عنه.')}</p>
            ) : null}
            {openOffers.map((o) => (
              <section key={o.id} className="panel decision" aria-labelledby={`offer-${o.id}`}>
                <p className="kicker">
                  {t('عرض شغل')}
                  {o.expires_at ? ` · ${t('ينتهي {date}', { date: dateLabel(o.expires_at, loc) ?? '' })}` : ''}
                </p>
                <h2 id={`offer-${o.id}`}>{o.title}</h2>
                <ul className="terms">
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
                <p className="hint">{t('خطاب العرض مش عقد عمل. العقد الرسمي بيتعمل مع الشركة.')}</p>
                <form action={myOfferAction} className="form">
                  <input type="hidden" name="offer" value={o.id} />
                  <input type="hidden" name="answer" value="accept" />
                  <button className="button" type="submit">
                    {t('أقبل العرض')}
                  </button>
                </form>
                <details className="withdraw">
                  <summary>{t('أعتذر عن العرض')}</summary>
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
              <section className="panel" aria-labelledby="past-offers">
                <h2 id="past-offers">{t('عروض سابقة')}</h2>
                <ul className="rows">
                  {pastOffers.map((o) => (
                    <li key={o.id}>
                      <h3>{o.title}</h3>
                      <p className="hint">{o.company_name}</p>
                      <p className="status">{t(OFFER_STATUS[o.status] ?? o.status)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {typeof sp.iv === 'string' ? (
              <p className={IV_OK.has(sp.iv) ? 'notice' : 'error'} role={IV_OK.has(sp.iv) ? 'status' : 'alert'}>
                {t(IV_ANSWER[sp.iv] ?? IV_ANSWER.problem ?? '')}
              </p>
            ) : null}
            <h2 id="interviews" className="inbox-h">
              {t('المقابلات')}
              {openInterviews.length + openAbsences.length > 0 ? (
                <span className="acct-count">{openInterviews.length + openAbsences.length}</span>
              ) : null}
            </h2>
            {openInterviews.length + openAbsences.length === 0 ? (
              <p className="inbox-empty">{t('لسه مفيش مقابلات مستنية ردّك. لما شركة تقترح مواعيد هتظهر هنا وتختار منها.')}</p>
            ) : null}
            {openInterviews.map((iv) => {
              const choosing = iv.status === 'proposed' || iv.status === 'reschedule_requested';
              return (
                <section key={iv.id} className="panel decision" aria-labelledby={`iv-${iv.id}`}>
                  <p className="kicker">
                    {t('مقابلة')} · {t(candidateInterviewStatusLabel(iv.status))}
                  </p>
                  <h2 id={`iv-${iv.id}`}>{t('مقابلة: {title}', { title: iv.job_title })}</h2>
                  <p className="company">{iv.company_name}</p>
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
                        <p className="hint">{t('طلبت ميعاد تاني والشركة اتبلّغت. لسه تقدر تختار واحد من المواعيد دي.')}</p>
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
                        <details className="withdraw">
                          <summary>{t('الميعاد مش مناسب')}</summary>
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
                    <details className="withdraw">
                      <summary>{t('مش هقدر أحضر')}</summary>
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
              <section key={a.id} className="panel decision" aria-labelledby={`ab-${a.id}`}>
                <h2 id={`ab-${a.id}`}>{t('الشركة سجلت إنك ماحضرتش المقابلة')}</h2>
                <p className="company">
                  {a.job_title} — {a.company_name}
                </p>
                <p className="hint">
                  {t('ردّك مش هيأثر على حصة التقديم.')}
                  {a.response_due_at
                    ? ` ${t('آخر ميعاد للرد: {date}', { date: candidateDateTimeLabel(a.response_due_at, loc) ?? '' })}`
                    : ''}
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
              <section className="panel" aria-labelledby="past-interviews">
                <h2 id="past-interviews">{t('مقابلات سابقة')}</h2>
                <ul className="rows">
                  {pastInterviews.map((iv) => (
                    <li key={iv.id}>
                      <h3>{iv.job_title}</h3>
                      <p className="hint">{iv.company_name}</p>
                      <p className="status">{t(candidateInterviewStatusLabel(iv.status))}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {profile.needs_refresh ? <p className="notice">{t('بياناتك بقالها أكتر من 6 شهور. راجعها واحفظها.')}</p> : null}
            <ExperienceSection facts={profile.facts} result={typeof sp.exp === 'string' ? sp.exp : undefined} />
            <JobAlertsBox alerts={alerts?.ok ? alerts.data : null} result={typeof sp.alerts === 'string' ? sp.alerts : undefined} />
            <CvBox has={cv?.ok ? cv.data.has_cv : false} uploadedAt={cv?.ok ? cv.data.uploaded_at : undefined} />
            <section className="panel" aria-labelledby="my-applications">
              <h2 id="my-applications">{t('الوظايف اللي قدّمت عليها')}</h2>
              {applications === null ? (
                <p className="hint">{t('مقدرناش نحمّل طلباتك دلوقتي.')}</p>
              ) : applications.length === 0 ? (
                <p className="hint">
                  {t('لسه ما قدّمتش على وظيفة.')} <Link href="/jobs">{t('شوف الوظايف')}</Link>
                </p>
              ) : (
                <>
                  <ul className="rows">
                    {applications.slice(0, 5).map((a) => (
                      <li key={a.id}>
                        <h3>
                          <Link href={`/jobs/${encodeURIComponent(a.job.slug)}`}>{a.job.title}</Link>
                        </h3>
                        <p className="hint">
                          {a.job.company_name ?? t('شركة غير معلنة')}
                          {a.submitted_at ? ` · ${t('اتبعت {date}', { date: dateLabel(a.submitted_at, loc) ?? '' })}` : ''}
                        </p>
                        <p className="status">{t(a.status_label_ar)}</p>
                        <Progress status={a.status} />
                        {a.status === 'offer' ? (
                          <p>
                            <a className="button secondary" href="#offers">
                              {t('شوف العرض')}
                            </a>
                          </p>
                        ) : null}
                        {a.status === 'interview_scheduled' ? (
                          <p>
                            <a className="button secondary" href="#interviews">
                              {t('شوف المقابلة')}
                            </a>
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link href="/me/applications">{t('كل طلباتي ({n})', { n: numberLabel(applications.length, loc) })}</Link>
                  </p>
                </>
              )}
            </section>
            <section className="panel" aria-labelledby="my-internships">
              <h2 id="my-internships">{t('تدريبي')}</h2>
              {internApplications.length === 0 && placements.length === 0 ? (
                <p className="hint">
                  {t('لسه ما قدّمتش على تدريب.')} <Link href="/internships">{t('شوف التدريب المدفوع')}</Link>
                </p>
              ) : (
                <>
                  <ul className="rows">
                    {placements.map((p) => (
                      <li key={p.id}>
                        <h3>{p.title ?? t('تدريبك')}</h3>
                        <p className="status">{t(PLACEMENT_STATUS[p.status])}</p>
                        <p className="hint">
                          {t('من {a} لـ {b}', { a: dateLabel(p.starts_on, loc) ?? '', b: dateLabel(p.ends_on, loc) ?? '' })}
                        </p>
                      </li>
                    ))}
                    {internApplications.map((a) => (
                      <li key={a.id}>
                        <h3>{t('طلب تدريب')}</h3>
                        <p className="status">{APPLICATION_STATUS[a.status]}</p>
                        <p className="hint">{t('اتبعت {date}', { date: dateLabel(a.created_at, loc) ?? '' })}</p>
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link href="/me/internships">{t('تفاصيل تدريبي')}</Link>
                  </p>
                </>
              )}
            </section>
            <section className="panel" id="about-you">
              <h2>{t('معلومات عنك')}</h2>
              {profile.facts.filter((f) => f.fact_type !== 'experience').length === 0 ? (
                <p className="hint">{t('لسه مفيش معلومات متسجلة.')}</p>
              ) : (
                <ul className="rows">
                  {profile.facts
                    .filter((f) => f.fact_type !== 'experience')
                    .map((f) => (
                      <li key={f.id}>
                        <h3>{t(FACT_TYPES[f.fact_type] ?? f.fact_type)}</h3>
                        <p>{text(f)}</p>
                        <p className="hint">{t(FACT_STATUS[f.status] ?? f.status)}</p>
                        <form action={factAction} className="inline-form">
                          <input type="hidden" name="id" value={f.id} />
                          {f.status === 'extracted' ? (
                            <button className="button" type="submit" name="action" value="confirm">
                              {t('صح')}
                            </button>
                          ) : null}
                          <button className="button secondary" type="submit" name="action" value="delete">
                            {t('امسحها')}
                          </button>
                        </form>
                      </li>
                    ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
