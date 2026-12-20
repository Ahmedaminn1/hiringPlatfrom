import { msg } from '../../../../lib/i18n/lang';
import Link from 'next/link';
import { MIcon } from '../../../material-icons';
import { notFound } from 'next/navigation';
import {
  getApplicationForCompany,
  listApplicationInterviews,
  listRejectionReasons,
  MOVES,
  unwrapForCompanyPage,
} from '../../../../lib/company';
import { EMPLOYER_PROBLEMS } from '../../../../lib/employer-problems';
import {
  appStatusLabel,
  checkLabel,
  dateLabel,
  dateTimeLabel,
  dressCodeLabel,
  interviewPlatformLabel,
  interviewStatusLabel,
  moveLabel,
} from '../../../../lib/labels';
import { requireStaffToken } from '../../../../lib/staff-session';
import { ContactBox } from '../../contact-box';
import { addToPoolAction } from '../../talent-pool/actions';
import { decisionAction, interviewAction, moveAction, proposeInterviewAction } from '../../actions';
import { getLangAndT } from '../../../../lib/i18n/server';
import { ProfileFacts } from './profile-facts';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('طلب تقديم — وظفني') };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WHO = { staff: msg('الشركة'), candidate: msg('المتقدم'), system: msg('النظام') } as const;

export default async function EmployerApplication({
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
  const here = `/employer/applications/${id}`;
  const token = await requireStaffToken(here);
  const a = unwrapForCompanyPage(await getApplicationForCompany(id, token), here);
  const moves = MOVES[a.status] ?? [];
  const reasonsResult = await listRejectionReasons(token).catch(() => null);
  const reasons = reasonsResult?.ok ? reasonsResult.data : [];
  const reasonLabel = (code: string | null | undefined) => reasons.find((r) => r.code === code)?.label_ar ?? code ?? null;
  const ivResult = await listApplicationInterviews(id, token).catch(() => null);
  const interviews = ivResult?.ok ? ivResult.data : null;
  const openInterview = (interviews ?? []).some((i) => ['proposed', 'confirmed', 'reschedule_requested'].includes(i.status));
  const canDecide = ['shortlisted', 'interview_scheduled', 'offer'].includes(a.status);
  const problemKey = typeof sp.problem === 'string' ? EMPLOYER_PROBLEMS[sp.problem] : undefined;
  const problem = problemKey ? t(problemKey) : undefined;

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8 w-full max-w-6xl mx-auto">
      <p>
        <Link href="/employer">{t('← كل الوظايف')}</Link>
      </p>
      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span
            className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-md shrink-0"
            aria-hidden="true"
          >
            {a.candidate_display_name.trim().charAt(0)}
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md text-light-on-surface">{a.candidate_display_name}</h1>
              <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                {t(appStatusLabel(a.status))}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {a.city ?? t('مدينة غير محددة')} · قدّم {dateLabel(a.applied_at, loc)}
              {a.contact_unlocked ? ` · ${t('بيانات التواصل مفتوحة')}` : ''}
            </p>
          </div>
        </div>
        {['under_review', 'shortlisted', 'interview_scheduled', 'offer', 'hired'].includes(a.status) ? (
          <Link
            className="button inline-flex items-center gap-gutter-xs self-start sm:self-auto"
            href={`/employer/applications/${a.application_id}/offer`}
          >
            <MIcon name="description" size={18} />
            {t('إرسال عرض وظيفي')}
          </Link>
        ) : null}
      </section>
      {sp.moved ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('اتنقل الطلب.')}
        </p>
      ) : null}
      {sp.interview ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('المواعيد ظهرت في ملف المرشح على وظفني، وهيختار ويرد من هناك.')}
        </p>
      ) : null}
      {sp.cancelled ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('الغينا المقابلة.')}
        </p>
      ) : null}
      {sp.attendance ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('سجّلنا الحضور.')}
        </p>
      ) : null}
      {sp.decided ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('سجّلنا القرار.')}
        </p>
      ) : null}
      {problem ? (
        <p className="error" role="alert">
          {problem}
        </p>
      ) : null}

      <div className="split">
        <div className="split-side">
          <form action={addToPoolAction}>
            <input type="hidden" name="application" value={a.application_id} />
            <button className="button secondary" type="submit">
              {t('احفظ في بنك المواهب')}
            </button>
          </form>
          {moves.length ? (
            <section
              aria-label={t('نقل الطلب')}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <h2 className="font-title text-title-lg text-light-on-surface">{t('نقل الطلب')}</h2>
              {moves
                .filter((m) => m !== 'rejected')
                .map((m) => (
                  <form key={m} action={moveAction}>
                    <input type="hidden" name="id" value={a.application_id} />
                    <input type="hidden" name="to" value={m} />
                    <button className="button secondary w-full !rounded-full" type="submit">
                      {t(moveLabel(m))}
                    </button>
                  </form>
                ))}
              {moves.includes('rejected') ? (
                <details className="withdraw">
                  <summary>{t('استبعاد')}</summary>
                  <form action={moveAction} className="form">
                    <input type="hidden" name="id" value={a.application_id} />
                    <input type="hidden" name="to" value="rejected" />
                    <label htmlFor="reason_code">{t('سبب الاستبعاد')}</label>
                    <select id="reason_code" name="reason_code" required defaultValue="">
                      <option value="" disabled>
                        {t('اختار السبب')}
                      </option>
                      {reasons.map((r) => (
                        <option key={r.code} value={r.code}>
                          {t(r.label_ar)}
                        </option>
                      ))}
                    </select>
                    <label htmlFor="note">{t('ملاحظة (اختياري)')}</label>
                    <textarea id="note" name="note" maxLength={1000} rows={3} />
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {t('المتقدم بيشوف إنه اتستبعد، مش السبب ولا الملاحظة.')}
                    </p>
                    <button className="button secondary" type="submit">
                      {t('أكّد الاستبعاد')}
                    </button>
                  </form>
                </details>
              ) : null}
            </section>
          ) : null}

          {['shortlisted', 'interview_scheduled', 'offer', 'hired'].includes(a.status) ? (
            <>
              <ContactBox id={a.application_id} unlocked={a.contact_unlocked} />
              <section aria-label={t('السيرة الذاتية')}>
                <h2 className="font-title text-title-lg text-light-on-surface">{t('السيرة الذاتية')}</h2>
                {sp.cv ? (
                  <p className="error" role="alert">
                    {sp.cv === 'none' ? t('المرشح ما رفعش سيرة ذاتية.') : t('مقدرناش نفتح الملف دلوقتي. جرّب تاني.')}
                  </p>
                ) : null}
                <form action={`/employer/applications/${a.application_id}/cv`} method="post">
                  <p className="font-body text-body-md text-light-on-surface-variant">{t('فتحها بيتسجل، والمرشح بيشوف إنكم فتحتوها.')}</p>
                  <button className="button secondary" type="submit">
                    {t('نزّل السيرة الذاتية')}
                  </button>
                </form>
              </section>
            </>
          ) : null}

          {['shortlisted', 'interview_scheduled'].includes(a.status) || (interviews ?? []).length > 0 ? (
            <section aria-label={t('المقابلات')}>
              <h2 className="font-title text-title-lg text-light-on-surface">{t('المقابلات')}</h2>
              {interviews === null ? (
                <p className="error" role="alert">
                  {t('مقدرناش نحمّل المقابلات دلوقتي.')}
                </p>
              ) : interviews.length === 0 ? (
                <p>{t('لسه مفيش مقابلات.')}</p>
              ) : (
                <ul className="grid grid-cols-1 gap-gutter-md">
                  {interviews.map((i) => (
                    <li key={i.id} className="job interview-card" data-status={i.status}>
                      <p className="status">{t(interviewStatusLabel(i.status))}</p>
                      {i.scheduled ? <p>{t('الميعاد: {date}', { date: dateTimeLabel(i.scheduled.start, loc) ?? '' })}</p> : null}
                      {!i.scheduled
                        ? i.slots.map((s) => (
                            <p key={s.start} className="facts">
                              {t('ميعاد مقترح: {date}', { date: dateTimeLabel(s.start, loc) ?? '' })}
                            </p>
                          ))
                        : null}
                      {i.mode === 'online' ? (
                        <p className="facts">
                          {t('أونلاين')}
                          {i.platform ? ` · ${t(interviewPlatformLabel(i.platform))}` : ''}
                        </p>
                      ) : i.location ? (
                        <p className="facts">{t('المكان: {place}', { place: i.location })}</p>
                      ) : null}
                      {i.dress_code ? (
                        <p className="facts">{t('اللبس المطلوب: {code}', { code: t(dressCodeLabel(i.dress_code)) })}</p>
                      ) : null}
                      {['proposed', 'confirmed', 'reschedule_requested'].includes(i.status) ? (
                        <form action={interviewAction}>
                          <input type="hidden" name="app" value={a.application_id} />
                          <input type="hidden" name="id" value={i.id} />
                          <button className="button secondary" type="submit" name="op" value="cancel">
                            {t('الغي المقابلة')}
                          </button>
                          {i.status === 'confirmed' ? (
                            <>
                              <button className="button" type="submit" name="op" value="attended">
                                {t('حضر')}
                              </button>
                              <button className="button secondary" type="submit" name="op" value="no_show">
                                {t('ماحضرش')}
                              </button>
                            </>
                          ) : null}
                        </form>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
              {['shortlisted', 'interview_scheduled'].includes(a.status) && !openInterview ? (
                <details className="withdraw">
                  <summary>{t('اقترح مواعيد مقابلة')}</summary>
                  <form action={proposeInterviewAction} className="form">
                    <input type="hidden" name="id" value={a.application_id} />
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {t(
                        'حدّد المواعيد اللي تناسبك (لحد 6 بتوقيت القاهرة، والميعاد لحد 24 ساعة). لو ما كتبتش النهاية الميعاد بيبقى ساعة. المرشح بيختار ويأكد من ملفه على وظفني (مفيش رسالة بتتبعت).',
                      )}
                    </p>
                    {[1, 2, 3].map((n) => (
                      <div key={n}>
                        <label htmlFor={`start_${n}`}>{t('بداية الميعاد {n}', { n })}</label>
                        <input id={`start_${n}`} name={`start_${n}`} type="datetime-local" dir="ltr" />
                        <label htmlFor={`end_${n}`}>{t('نهاية الميعاد {n} (اختياري)', { n })}</label>
                        <input id={`end_${n}`} name={`end_${n}`} type="datetime-local" dir="ltr" />
                      </div>
                    ))}
                    <details>
                      <summary>{t('مواعيد زيادة')}</summary>
                      {[4, 5, 6].map((n) => (
                        <div key={n}>
                          <label htmlFor={`start_${n}`}>{t('بداية الميعاد {n}', { n })}</label>
                          <input id={`start_${n}`} name={`start_${n}`} type="datetime-local" dir="ltr" />
                          <label htmlFor={`end_${n}`}>{t('نهاية الميعاد {n} (اختياري)', { n })}</label>
                          <input id={`end_${n}`} name={`end_${n}`} type="datetime-local" dir="ltr" />
                        </div>
                      ))}
                    </details>
                    <fieldset className="choices">
                      <legend>{t('نوع المقابلة')}</legend>
                      <label className="check">
                        <input type="radio" name="mode" value="offline" defaultChecked />
                        <span>{t('من مقر الشركة')}</span>
                      </label>
                      <label className="check">
                        <input type="radio" name="mode" value="online" />
                        <span>{t('أونلاين')}</span>
                      </label>
                    </fieldset>
                    <label htmlFor="location">{t('مكان المقابلة (للمقابلة من مقر الشركة)')}</label>
                    <input id="location" name="location" type="text" maxLength={300} />
                    <label htmlFor="platform">{t('المنصة (للمقابلة الأونلاين)')}</label>
                    <select id="platform" name="platform" defaultValue="">
                      <option value="">{t('اختار')}</option>
                      <option value="zoom">Zoom</option>
                      <option value="teams">Microsoft Teams</option>
                      <option value="google_meet">Google Meet</option>
                      <option value="other">{t('منصة تانية')}</option>
                    </select>
                    <label htmlFor="meeting_link">{t('لينك المقابلة (للمقابلة الأونلاين)')}</label>
                    <input id="meeting_link" name="meeting_link" type="url" dir="ltr" maxLength={500} placeholder="https://" />
                    <label htmlFor="dress_code">{t('اللبس المطلوب (اختياري)')}</label>
                    <select id="dress_code" name="dress_code" defaultValue="">
                      <option value="">{t('مش محدد')}</option>
                      <option value="formal">{t('رسمي (Formal)')}</option>
                      <option value="semi_formal">{t('شبه رسمي (Semi-formal)')}</option>
                      <option value="casual">{t('كاجوال (Casual)')}</option>
                    </select>
                    <button className="button" type="submit">
                      {t('ابعت المواعيد')}
                    </button>
                  </form>
                </details>
              ) : null}
            </section>
          ) : null}

          {canDecide ? (
            <section aria-label={t('القرار النهائي')}>
              <details className="withdraw">
                <summary>{t('قرار نهائي')}</summary>
                <form action={decisionAction} className="form">
                  <input type="hidden" name="id" value={a.application_id} />
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t('التعيين بيجدول تقييم الـ 90 يوم تلقائيًا (داخلي).')}
                  </p>
                  <label htmlFor="decision">{t('القرار')}</label>
                  <select id="decision" name="decision" defaultValue="hired">
                    <option value="hired">{t('تعيين')}</option>
                    <option value="offer_declined">{t('المرشح رفض العرض')}</option>
                    <option value="rejected">{t('استبعاد')}</option>
                  </select>
                  <label htmlFor="start_date">{t('تاريخ بداية الشغل (للتعيين)')}</label>
                  <input id="start_date" name="start_date" type="date" dir="ltr" />
                  <label htmlFor="targets_agreed">{t('الأهداف المتفق عليها (اختياري)')}</label>
                  <textarea id="targets_agreed" name="targets_agreed" maxLength={1000} rows={2} />
                  <label htmlFor="decision_reason">{t('سبب الاستبعاد (للاستبعاد بس)')}</label>
                  <select id="decision_reason" name="reason_code" defaultValue="">
                    <option value="">{t('اختار السبب')}</option>
                    {reasons.map((r) => (
                      <option key={r.code} value={r.code}>
                        {t(r.label_ar)}
                      </option>
                    ))}
                  </select>
                  <button className="button" type="submit">
                    {t('سجّل القرار')}
                  </button>
                </form>
              </details>
            </section>
          ) : null}
        </div>
        <div className="split-main">
          <section aria-label={t('ملف المتقدم')} className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-light-on-surface">{t('ملف المتقدم')}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{t('ده اللي المتقدم كاتبه في ملفه. هو اللي بيعدّله.')}</p>
            <ProfileFacts facts={a.facts} />
          </section>
          <section aria-label={t('الشروط')}>
            <h2 className="font-title text-title-lg text-light-on-surface">{t('الشروط')}</h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('الدرجات لسه مش محسوبة. ده اللي المتقدم قاله عن نفسه.')}
            </p>
            {a.checks?.length ? (
              <ul className="grid grid-cols-1 gap-gutter-md">
                {a.checks.map((c) => (
                  <li
                    key={c.requirement}
                    className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <p>
                      {c.requirement} ({c.kind === 'must' ? t('أساسي') : t('مفضّل')})
                    </p>
                    <p className="status">{t(checkLabel(c.result))}</p>
                    {c.evidence_text ? <p className="facts">{c.evidence_text}</p> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{t('مفيش شروط.')}</p>
            )}
          </section>

          <section aria-label={t('الإجابات')}>
            <h2 className="font-title text-title-lg text-light-on-surface">{t('الإجابات')}</h2>
            {a.answers?.length ? (
              <dl>
                {a.answers.map((x) => (
                  <div key={x.question_id}>
                    <dt>{x.prompt}</dt>
                    <dd>{typeof x.answer === 'boolean' ? (x.answer ? t('أيوه') : t('لأ')) : String(x.answer ?? '')}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>{t('مفيش إجابات.')}</p>
            )}
          </section>

          <section aria-label={t('السجل')}>
            <h2 className="font-title text-title-lg text-light-on-surface">{t('السجل')}</h2>
            <ol>
              {(a.history ?? []).map((h) => (
                <li key={`${h.changed_at}-${h.to_status}`}>
                  {t(appStatusLabel(h.to_status))} — {t(WHO[h.changed_by_kind])} — {dateLabel(h.changed_at, loc)}
                  {h.reason_code ? ` — ${t(reasonLabel(h.reason_code) ?? '')}` : ''}
                  {h.note ? ` — ${h.note}` : ''}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
