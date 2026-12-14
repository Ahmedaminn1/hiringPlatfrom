import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { listMyApplications, unwrapForPage } from '../../../lib/candidate';
import { FACT_STATUS, FACT_TYPES } from '../../../lib/labels';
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
import { factAction } from './actions';
import { CvBox } from './cv-box';
import { ProfileForm } from './profile-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ملفي — وظفني' };

const HERE = '/me/profile';

const IV_ANSWER: Record<string, string> = {
  confirm: 'الميعاد اتأكد. الشركة اتبلّغت.',
  reschedule: 'بلّغنا الشركة إن الميعاد مش مناسب. هيبعتولك ميعاد جديد لو اتفق.',
  decline: 'سجّلنا اعتذارك عن المقابلة. الشركة اتبلّغت.',
  apologize: 'سجّلنا اعتذارك عن المقابلة. الشركة اتبلّغت.',
  absence_done: 'ردّك اتسجّل. شكرًا.',
  choose_slot: 'اختار ميعاد الأول.',
  choose_response: 'اختار إيه اللي حصل.',
  confirm_deadline_passed: 'آخر ميعاد للتأكيد عدّى.',
  slot_passed: 'الميعاد ده عدّى. اختار ميعاد تاني.',
  interview_not_open: 'المقابلة دي مابقتش مفتوحة للتعديل.',
  invalid_slot: 'اختار ميعاد من المواعيد المعروضة.',
  apology_window_closed: 'الاعتذار متاح لحد ساعتين قبل المقابلة. كلّم الشركة مباشرة.',
  note_too_long: 'الملاحظة طويلة أوي (500 حرف بالكتير).',
  already_answered: 'رديت على ده قبل كده.',
  response_window_closed: 'الوقت المتاح للرد خلص.',
  problem: 'حصل خطأ ومقدرناش نكمّل. جرّب تاني.',
};
const IV_OK = new Set(['confirm', 'reschedule', 'decline', 'apologize', 'absence_done']);
const OFFER_ANSWER: Record<string, string> = {
  accepted: 'قبلت العرض. مبروك! الشركة هتتواصل معاك بخطوات الاستلام.',
  declined: 'سجّلنا اعتذارك عن العرض.',
  expired: 'العرض ده انتهى. كلّم الشركة لو لسه مهتم.',
  problem: 'مقدرناش نسجّل ردك. جرّب تاني.',
};
const OFFER_STATUS: Record<string, string> = {
  accepted: 'قبلت العرض',
  declined: 'اعتذرت عن العرض',
  expired: 'العرض انتهى',
  withdrawn: 'الشركة سحبت العرض',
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
  const sp = await searchParams;
  const token = await requireAccessToken(HERE);
  const profile = await load(token);
  const cv = await getMyCv(token).catch(() => null);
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
  // What the candidate applied for and how far each got. A failed load only hides that section.
  const applied = await listMyApplications(token).catch(() => null);
  const applications = applied?.ok ? applied.data : null;
  const [internApps, placed] = await Promise.all([myInternApplications(token).catch(() => null), myPlacements(token).catch(() => null)]);
  const internApplications = internApps?.ok ? internApps.data : [];
  const placements = placed?.ok ? placed.data : [];
  return (
    <main className="wide">
      <h1>ملفي</h1>
      {sp.problem ? (
        <p className="error" role="alert">
          مقدرناش ننفّذ الخطوة. جرّب تاني.
        </p>
      ) : null}
      {!profile ? (
        <p className="error" role="alert">
          مقدرناش نحمّل ملفك دلوقتي. جرّب تاني.
        </p>
      ) : (
        <div className="split">
          <div className="split-side">
            <section className="panel">
              <h2>قوة البروفايل</h2>
              <p>ملفك مكتمل بنسبة {profile.completeness_pct}%.</p>
              <progress value={profile.completeness_pct} max={100} aria-label="اكتمال الملف" />
              <p className="hint">
                رقمك: <span dir="ltr">{profile.phone_e164}</span>
              </p>
            </section>
            <section className="panel">
              <ul className="rows">
                <li>
                  <Link href="/me/applications">كل طلباتي</Link>
                </li>
                <li>
                  <Link href="/me/internships">تدريبي</Link>
                </li>
                <li>
                  <Link href="/me/onboarding">استلامي</Link>
                </li>
                <li>
                  <Link href="/me/account?reset=1">تغيير الباسورد</Link>
                </li>
                <li>
                  <Link href="/me/privacy">موافقاتي وبياناتي</Link>
                </li>
              </ul>
            </section>
          </div>
          <div className="split-main">
            {openOffers.length + openInterviews.length + openAbsences.length > 0 ? (
              <div className="inbox-banner">
                <span>مستنيّك ردّك:</span>
                {openOffers.length > 0 ? <a href="#offers">{numberLabel(openOffers.length)} عرض شغل ←</a> : null}
                {openInterviews.length > 0 ? <a href="#interviews">{numberLabel(openInterviews.length)} مقابلة ←</a> : null}
                {openAbsences.length > 0 ? <a href="#interviews">رد على مقابلة ماحضرتهاش ←</a> : null}
              </div>
            ) : null}
            {typeof sp.offer === 'string' ? (
              <p className={sp.offer === 'problem' ? 'error' : 'notice'} role={sp.offer === 'problem' ? 'alert' : 'status'}>
                {OFFER_ANSWER[sp.offer] ?? OFFER_ANSWER.problem}
              </p>
            ) : null}
            <h2 id="offers" className="inbox-h">
              عروض الشغل
              {openOffers.length > 0 ? <span className="acct-count">{openOffers.length}</span> : null}
            </h2>
            {openOffers.length === 0 ? (
              <p className="inbox-empty">لسه مفيش عروض مستنية ردّك. لما شركة تبعتلك عرض هيظهر هنا وتقبله أو تعتذر عنه.</p>
            ) : null}
            {openOffers.map((o) => (
              <section key={o.id} className="panel decision" aria-labelledby={`offer-${o.id}`}>
                <p className="kicker">عرض شغل{o.expires_at ? ` · ينتهي ${dateLabel(o.expires_at)}` : ''}</p>
                <h2 id={`offer-${o.id}`}>{o.title}</h2>
                <ul className="terms">
                  <li>{o.company_name}</li>
                  <li>البداية: {dateLabel(o.start_date)}</li>
                  <li>
                    المرتب: {numberLabel(o.salary_amount)} جنيه ({BASIS[o.salary_basis] ?? ''})
                    {o.commission_text ? ` + ${o.commission_text}` : ''}
                  </li>
                  <li>{o.schedule_text}</li>
                  <li>{o.probation_months ? `فترة تجربة ${numberLabel(o.probation_months)} شهور` : 'من غير فترة تجربة'}</li>
                  {o.benefits_text ? <li>{o.benefits_text}</li> : null}
                </ul>
                <p className="hint">خطاب العرض مش عقد عمل. العقد الرسمي بيتعمل مع الشركة.</p>
                <form action={myOfferAction} className="form">
                  <input type="hidden" name="offer" value={o.id} />
                  <input type="hidden" name="answer" value="accept" />
                  <button className="button" type="submit">
                    أقبل العرض
                  </button>
                </form>
                <details className="withdraw">
                  <summary>أعتذر عن العرض</summary>
                  <form action={myOfferAction} className="form">
                    <input type="hidden" name="offer" value={o.id} />
                    <input type="hidden" name="answer" value="decline" />
                    <label htmlFor={`reason-${o.id}`}>السبب (اختياري)</label>
                    <select id={`reason-${o.id}`} name="reason" defaultValue="">
                      <option value="">من غير سبب</option>
                      {Object.entries(DECLINE_REASONS).map(([code, label]) => (
                        <option key={code} value={code}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <button className="button secondary" type="submit">
                      أيوه، أعتذر
                    </button>
                  </form>
                </details>
              </section>
            ))}
            {pastOffers.length > 0 ? (
              <section className="panel" aria-labelledby="past-offers">
                <h2 id="past-offers">عروض سابقة</h2>
                <ul className="rows">
                  {pastOffers.map((o) => (
                    <li key={o.id}>
                      <h3>{o.title}</h3>
                      <p className="hint">{o.company_name}</p>
                      <p className="status">{OFFER_STATUS[o.status] ?? o.status}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {typeof sp.iv === 'string' ? (
              <p className={IV_OK.has(sp.iv) ? 'notice' : 'error'} role={IV_OK.has(sp.iv) ? 'status' : 'alert'}>
                {IV_ANSWER[sp.iv] ?? IV_ANSWER.problem}
              </p>
            ) : null}
            <h2 id="interviews" className="inbox-h">
              المقابلات
              {openInterviews.length + openAbsences.length > 0 ? (
                <span className="acct-count">{openInterviews.length + openAbsences.length}</span>
              ) : null}
            </h2>
            {openInterviews.length + openAbsences.length === 0 ? (
              <p className="inbox-empty">لسه مفيش مقابلات مستنية ردّك. لما شركة تقترح مواعيد هتظهر هنا وتختار منها.</p>
            ) : null}
            {openInterviews.map((iv) => {
              const choosing = iv.status === 'proposed' || iv.status === 'reschedule_requested';
              return (
                <section key={iv.id} className="panel decision" aria-labelledby={`iv-${iv.id}`}>
                  <p className="kicker">مقابلة · {candidateInterviewStatusLabel(iv.status)}</p>
                  <h2 id={`iv-${iv.id}`}>مقابلة: {iv.job_title}</h2>
                  <p className="company">{iv.company_name}</p>
                  <dl className="facts-list">
                    <div>
                      <dt>المكان</dt>
                      <dd>{iv.location}</dd>
                    </div>
                    {iv.status === 'confirmed' && iv.scheduled ? (
                      <div>
                        <dt>الميعاد المتأكد</dt>
                        <dd>{slotLabel(iv.scheduled)}</dd>
                      </div>
                    ) : null}
                    {choosing && iv.confirm_deadline ? (
                      <div>
                        <dt>آخر ميعاد للتأكيد</dt>
                        <dd>{candidateDateTimeLabel(iv.confirm_deadline)}</dd>
                      </div>
                    ) : null}
                  </dl>
                  {choosing ? (
                    <>
                      {iv.status === 'reschedule_requested' ? (
                        <p className="hint">طلبت ميعاد تاني والشركة اتبلّغت. لسه تقدر تختار واحد من المواعيد دي.</p>
                      ) : null}
                      <form action={myInterviewAction} className="form" noValidate>
                        <input type="hidden" name="interview" value={iv.id} />
                        <input type="hidden" name="kind" value="confirm" />
                        <fieldset>
                          <legend>اختار ميعاد</legend>
                          <div className="choices stacked">
                            {iv.slots.map((s, i) => (
                              <label key={`${s.start}-${i}`} className="choice">
                                <input type="radio" name="slot" value={i} defaultChecked={iv.slots.length === 1} /> {slotLabel(s)}
                              </label>
                            ))}
                          </div>
                        </fieldset>
                        <button className="button" type="submit">
                          أكّد الميعاد
                        </button>
                      </form>
                      {iv.status === 'proposed' ? (
                        <details className="withdraw">
                          <summary>الميعاد مش مناسب</summary>
                          <form action={myInterviewAction} className="form" noValidate>
                            <input type="hidden" name="interview" value={iv.id} />
                            <input type="hidden" name="kind" value="reschedule" />
                            <label htmlFor={`sug-${iv.id}`}>ميعاد يناسبك (اختياري)</label>
                            <textarea id={`sug-${iv.id}`} name="text" rows={3} maxLength={500} />
                            <button className="button secondary" type="submit">
                              ابعت للشركة
                            </button>
                          </form>
                        </details>
                      ) : null}
                    </>
                  ) : null}
                  {choosing || iv.can_apologize ? (
                    <details className="withdraw">
                      <summary>مش هقدر أحضر</summary>
                      <form action={myInterviewAction} className="form" noValidate>
                        <input type="hidden" name="interview" value={iv.id} />
                        <input type="hidden" name="kind" value="decline" />
                        <p>لو اعتذرت، الشركة هتتبلّغ والمقابلة هتتلغي. متأكد؟</p>
                        <label htmlFor={`dec-${iv.id}`}>السبب (اختياري)</label>
                        <textarea id={`dec-${iv.id}`} name="text" rows={3} maxLength={500} />
                        <button className="button secondary" type="submit">
                          أيوه، هعتذر
                        </button>
                      </form>
                    </details>
                  ) : null}
                </section>
              );
            })}
            {openAbsences.map((a) => (
              <section key={a.id} className="panel decision" aria-labelledby={`ab-${a.id}`}>
                <h2 id={`ab-${a.id}`}>الشركة سجلت إنك ماحضرتش المقابلة</h2>
                <p className="company">
                  {a.job_title} — {a.company_name}
                </p>
                <p className="hint">
                  ردّك مش هيأثر على حصة التقديم.{a.response_due_at ? ` آخر ميعاد للرد: ${candidateDateTimeLabel(a.response_due_at)}` : ''}
                </p>
                <form action={myAbsenceAction} className="form" noValidate>
                  <input type="hidden" name="absence" value={a.id} />
                  <fieldset>
                    <legend>إيه اللي حصل؟</legend>
                    <div className="choices stacked">
                      {ABSENCE_RESPONSES.map((r) => (
                        <label key={r} className="choice">
                          <input type="radio" name="response" value={r} /> {absenceResponseLabel(r)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label htmlFor={`note-${a.id}`}>ملاحظة (اختياري)</label>
                  <textarea id={`note-${a.id}`} name="note" rows={3} maxLength={500} />
                  <button className="button" type="submit">
                    ابعت ردّي
                  </button>
                </form>
              </section>
            ))}
            {pastInterviews.length > 0 ? (
              <section className="panel" aria-labelledby="past-interviews">
                <h2 id="past-interviews">مقابلات سابقة</h2>
                <ul className="rows">
                  {pastInterviews.map((iv) => (
                    <li key={iv.id}>
                      <h3>{iv.job_title}</h3>
                      <p className="hint">{iv.company_name}</p>
                      <p className="status">{candidateInterviewStatusLabel(iv.status)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {profile.needs_refresh ? <p className="notice">بياناتك بقالها أكتر من 6 شهور. راجعها واحفظها.</p> : null}
            <section className="panel">
              <h2>البيانات الأساسية</h2>
              <ProfileForm profile={profile} />
            </section>
            <CvBox has={cv?.ok ? cv.data.has_cv : false} uploadedAt={cv?.ok ? cv.data.uploaded_at : undefined} />
            <section className="panel" aria-labelledby="my-applications">
              <h2 id="my-applications">الوظايف اللي قدّمت عليها</h2>
              {applications === null ? (
                <p className="hint">مقدرناش نحمّل طلباتك دلوقتي.</p>
              ) : applications.length === 0 ? (
                <p className="hint">
                  لسه ما قدّمتش على وظيفة. <Link href="/jobs">شوف الوظايف</Link>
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
                          {a.job.company_name ?? 'شركة غير معلنة'}
                          {a.submitted_at ? ` · اتبعت ${dateLabel(a.submitted_at)}` : ''}
                        </p>
                        <p className="status">{a.status_label_ar}</p>
                        <Progress status={a.status} />
                        {a.status === 'offer' ? (
                          <p>
                            <a className="button secondary" href="#offers">
                              شوف العرض
                            </a>
                          </p>
                        ) : null}
                        {a.status === 'interview_scheduled' ? (
                          <p>
                            <a className="button secondary" href="#interviews">
                              شوف المقابلة
                            </a>
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link href="/me/applications">كل طلباتي ({numberLabel(applications.length)})</Link>
                  </p>
                </>
              )}
            </section>
            <section className="panel" aria-labelledby="my-internships">
              <h2 id="my-internships">تدريبي</h2>
              {internApplications.length === 0 && placements.length === 0 ? (
                <p className="hint">
                  لسه ما قدّمتش على تدريب. <Link href="/internships">شوف التدريب المدفوع</Link>
                </p>
              ) : (
                <>
                  <ul className="rows">
                    {placements.map((p) => (
                      <li key={p.id}>
                        <h3>{p.title ?? 'تدريبك'}</h3>
                        <p className="status">{PLACEMENT_STATUS[p.status]}</p>
                        <p className="hint">
                          من {dateLabel(p.starts_on)} لـ {dateLabel(p.ends_on)}
                        </p>
                      </li>
                    ))}
                    {internApplications.map((a) => (
                      <li key={a.id}>
                        <h3>طلب تدريب</h3>
                        <p className="status">{APPLICATION_STATUS[a.status]}</p>
                        <p className="hint">اتبعت {dateLabel(a.created_at)}</p>
                      </li>
                    ))}
                  </ul>
                  <p>
                    <Link href="/me/internships">تفاصيل تدريبي</Link>
                  </p>
                </>
              )}
            </section>
            <section className="panel">
              <h2>معلومات عنك</h2>
              {profile.facts.length === 0 ? (
                <p className="hint">لسه مفيش معلومات متسجلة.</p>
              ) : (
                <ul className="rows">
                  {profile.facts.map((f) => (
                    <li key={f.id}>
                      <h3>{FACT_TYPES[f.fact_type] ?? f.fact_type}</h3>
                      <p>{text(f)}</p>
                      <p className="hint">{FACT_STATUS[f.status] ?? f.status}</p>
                      <form action={factAction} className="inline-form">
                        <input type="hidden" name="id" value={f.id} />
                        {f.status === 'extracted' ? (
                          <button className="button" type="submit" name="action" value="confirm">
                            صح
                          </button>
                        ) : null}
                        <button className="button secondary" type="submit" name="action" value="delete">
                          امسحها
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
