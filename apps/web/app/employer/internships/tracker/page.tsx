import { msg } from '../../../../lib/i18n/lang';
import Link from 'next/link';
import { unwrapForCompanyPage } from '../../../../lib/company';
import {
  companyPlacements,
  END_OUTCOMES,
  listInternships,
  PLACEMENT_STATUS,
  STIPEND_STATUS,
  type Placement,
} from '../../../../lib/internships';
import { dateLabel, numberLabel } from '../../../../lib/labels';
import { RATINGS } from '../../../../lib/post-hire';
import { requireStaffToken } from '../../../../lib/staff-session';
import { EmployeeFlash } from '../../employees/flash';
import { endAction, mentorAction, paidAction, workReviewAction } from './actions';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('متابعة المتدربين — وظفني') };
}

const HERE = '/employer/internships/tracker';
const TABS = [
  { key: 'work', label: msg('الخطة والتسليمات') },
  { key: 'mentor', label: msg('تقييمات المدرب') },
  { key: 'pay', label: msg('المكافآت') },
  { key: 'end', label: msg('النهاية') },
] as const;

const WEEK = 7 * 24 * 3600 * 1000;

/** Which week of the internship today is, kept between 0 (not started) and the last one. */
function weeks(p: Placement, today: number) {
  const start = Date.parse(p.starts_on);
  const total = Math.max(1, Math.round((Date.parse(p.ends_on) - start) / WEEK));
  const now = today < start ? 0 : Math.min(total, Math.floor((today - start) / WEEK) + 1);
  return { now, total };
}

/** One line under the intern's name: the thing that needs the company, or how they are doing. */
function headline(p: Placement): string {
  if (p.status !== 'active') return PLACEMENT_STATUS[p.status] ?? '';
  if (p.deliverables.some((d) => d.accepted === null)) return msg('تسليم محتاج مراجعة');
  if (p.stipends.some((s) => s.status === 'disputed')) return msg('بلاغ على مكافأة');
  const last = [...p.mentor_reviews].reverse().find((r) => r.rating);
  return last?.rating ? (RATINGS[last.rating] ?? last.rating) : msg('شغال');
}

export default async function Tracker({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireStaffToken(HERE);
  const list = unwrapForCompanyPage(await companyPlacements(token), HERE);
  const internships = await listInternships(token).catch(() => null);
  const index = Math.max(
    0,
    list.findIndex((x) => x.id === sp.intern),
  );
  const p = list[index];
  const tab = TABS.find((tb) => tb.key === sp.tab)?.key ?? 'work';
  const plan = (internships?.ok ? internships.data.find((i) => i.id === p?.internship_id)?.learning_plan : undefined) ?? [];
  const link = (intern: string, key: string) => `${HERE}?intern=${encodeURIComponent(intern)}&tab=${key}`;
  const progress = p ? weeks(p, Date.now()) : null;
  const back = p ? <input type="hidden" name="back" value={`intern=${encodeURIComponent(p.id)}&tab=${tab}`} /> : null;

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href="/employer/internships">{t('← التدريب المدفوع')}</Link>
      </p>
      <div className="page-head area-band">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('متابعة المتدربين')}</h1>
        <Link className="button secondary" href="/employer/internships/new">
          {t('+ تدريب جديد')}
        </Link>
      </div>
      <EmployeeFlash sp={sp} done={t('اتسجل.')} />
      {!p || !progress ? (
        <section className="state">
          <p>{t('لسه مفيش متدربين. لما تقبل متقدم هيظهر هنا.')}</p>
        </section>
      ) : (
        <>
          <nav className="intern-picker" aria-label={t('المتدربين')}>
            {list.map((x, n) => (
              <Link key={x.id} href={link(x.id, tab)} aria-current={x.id === p.id ? 'page' : undefined}>
                <strong>{t('متدرب {n}', { n: numberLabel(n + 1, loc) })}</strong>
                <span>{t(headline(x))}</span>
              </Link>
            ))}
          </nav>

          <section className="panel intern-head">
            <span className="avatar round" aria-hidden="true">
              {numberLabel(index + 1, loc)}
            </span>
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t('متدرب {n}', { n: numberLabel(index + 1, loc) })} · {p.title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('من {a} لـ {b}', { a: dateLabel(p.starts_on, loc) ?? '', b: dateLabel(p.ends_on, loc) ?? '' })} ·{' '}
                {t(PLACEMENT_STATUS[p.status])}
              </p>
            </div>
            <div className="weeks">
              <p>
                {progress.now
                  ? t('أسبوع {a} من {b}', { a: numberLabel(progress.now, loc), b: numberLabel(progress.total, loc) })
                  : t('لسه ما بدأش · {n} أسابيع', { n: numberLabel(progress.total, loc) })}
              </p>
              <progress value={progress.now} max={progress.total} aria-label={t('تقدم التدريب')} />
            </div>
          </section>

          <nav className="filters" aria-label={t('أقسام المتابعة')}>
            {TABS.map((tb) => (
              <Link key={tb.key} href={link(p.id, tb.key)} aria-current={tab === tb.key ? 'page' : undefined}>
                {t(tb.label)}
              </Link>
            ))}
          </nav>

          {tab === 'work' ? (
            <section className="panel" aria-label={t('الخطة والتسليمات')}>
              {plan.length ? (
                <ul className="rows plan">
                  {plan.map((o) => (
                    <li key={`${o.week_from}-${o.title}`}>
                      <span className="plan-weeks">
                        {t('أسبوع {a}–{b}', { a: numberLabel(o.week_from, loc), b: numberLabel(o.week_to, loc) })}
                      </span>
                      <strong dir="auto">{o.title}</strong>
                      <span className="hint">{o.deliverable}</span>
                      <span className="pill off">
                        {progress.now < o.week_from ? t('لسه') : progress.now > o.week_to ? t('خلصت مدته') : t('شغال عليه')}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <h3 className="font-title text-title-md text-light-on-surface">{t('التسليمات')}</h3>
              {p.deliverables.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant">{t('لسه مفيش تسليمات.')}</p>
              ) : null}
              <ul className="flex flex-col divide-y divide-light-outline-variant">
                {p.deliverables.map((d) => (
                  <li key={d.id}>
                    <div className="row-head">
                      <a dir="auto" href={d.link} rel="noreferrer noopener" target="_blank" className="tap">
                        {d.title}
                      </a>
                      <span className={`pill ${d.accepted ? 'on' : 'off'}`}>
                        {d.accepted === null ? t('محتاج مراجعة') : d.accepted ? t('اتقبل') : t('محتاج تعديل')}
                      </span>
                    </div>
                    {d.accepted === null ? (
                      <form action={workReviewAction} className="form review-box">
                        {back}
                        <input type="hidden" name="id" value={d.id} />
                        <label htmlFor={`f-${d.id}`}>{t('ملاحظتك على التسليم')}</label>
                        <textarea id={`f-${d.id}`} name="feedback" aria-required="true" rows={2} maxLength={1000} />
                        <label className="check">
                          <input type="checkbox" name="portfolio" />
                          <span>{t('يظهر في بورتفوليو المتدرب')}</span>
                        </label>
                        <button className="button" type="submit" name="accepted" value="yes">
                          {t('اقبل')}
                        </button>
                        <button className="button secondary" type="submit" name="accepted" value="no">
                          {t('محتاج تعديل')}
                        </button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {tab === 'mentor' ? (
            <section className="panel" aria-label={t('تقييمات المدرب')}>
              {p.mentor_reviews.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش تقييمات مجدولة.')}</p>
              ) : null}
              <ul className="flex flex-col divide-y divide-light-outline-variant">
                {p.mentor_reviews.map((r) => (
                  <li key={r.id}>
                    <p>
                      {t('أسبوع {n}', { n: numberLabel(r.week_no, loc) })} —{' '}
                      {r.rating
                        ? `${t(RATINGS[r.rating] ?? '')}: ${r.note ?? ''}`
                        : t('ميعاده {date}', { date: dateLabel(r.due_on, loc) ?? '' })}
                    </p>
                    {r.rating || p.status !== 'active' ? null : (
                      <form action={mentorAction} className="form review-box">
                        {back}
                        <input type="hidden" name="id" value={r.id} />
                        <label htmlFor={`r-${r.id}`}>{t('ماشي إزاي؟')}</label>
                        <select id={`r-${r.id}`} name="rating" aria-required="true" defaultValue="">
                          <option value="">{t('اختار')}</option>
                          {Object.entries(RATINGS).map(([code, label]) => (
                            <option key={code} value={code}>
                              {t(label)}
                            </option>
                          ))}
                        </select>
                        <label htmlFor={`n-${r.id}`}>{t('ملاحظة (10 حروف على الأقل)')}</label>
                        <textarea id={`n-${r.id}`} name="note" aria-required="true" rows={2} maxLength={1000} />
                        <button className="button secondary" type="submit">
                          {t('سجل التقييم')}
                        </button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {tab === 'pay' ? (
            <section className="panel" aria-label={t('المكافآت')}>
              <ul className="flex flex-col divide-y divide-light-outline-variant">
                {p.stipends.map((s) => (
                  <li key={s.id} className="row-head">
                    <p>
                      {t('دفعة {no}: {amount} جنيه يوم {date}', {
                        no: numberLabel(s.period_no, loc),
                        amount: numberLabel(s.amount, loc),
                        date: dateLabel(s.due_on, loc) ?? '',
                      })}
                    </p>
                    <span className={`pill ${s.status === 'confirmed' ? 'on' : 'off'}`}>{t(STIPEND_STATUS[s.status] ?? s.status)}</span>
                    {s.status === 'due' || s.status === 'disputed' ? (
                      <form action={paidAction}>
                        {back}
                        <input type="hidden" name="id" value={s.id} />
                        <button className="button secondary" type="submit">
                          {t('دفعتها')}
                        </button>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {tab === 'end' ? (
            <section className="panel" aria-label={t('النهاية')}>
              {p.status !== 'active' ? (
                <p>{p.status === 'pending_terms' ? t('المتدرب لسه ما وافقش على الشروط.') : t('التدريب ده خلص.')}</p>
              ) : (
                <form action={endAction} className="form review-box">
                  {back}
                  <input type="hidden" name="id" value={p.id} />
                  <label htmlFor="outcome">{t('النتيجة')}</label>
                  <select id="outcome" name="outcome" aria-required="true" defaultValue="">
                    <option value="">{t('اختار')}</option>
                    {Object.entries(END_OUTCOMES).map(([code, label]) => (
                      <option key={code} value={code}>
                        {t(label)}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="recommendation">{t('التوصية (30 حرف على الأقل، لو اخترت توصية)')}</label>
                  <textarea id="recommendation" name="recommendation" rows={3} maxLength={2000} />
                  <button className="button secondary" type="submit">
                    {t('أنه التدريب')}
                  </button>
                </form>
              )}
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
