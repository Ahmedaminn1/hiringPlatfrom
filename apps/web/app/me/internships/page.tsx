import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import {
  APPLICATION_STATUS,
  myInternApplications,
  myPlacements,
  PLACEMENT_STATUS,
  STIPEND_STATUS,
  type Placement,
} from '../../../lib/internships';
import { dateLabel, numberLabel, type Loc } from '../../../lib/labels';
import { requireAccessToken } from '../../../lib/session';
import { acceptTermsAction, stipendAction, workAction } from './actions';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('تدريبي — وظفني') };
}

const HERE = '/me/internships';
const DONE: Record<string, string> = {
  terms: msg('تمام، التدريب بدأ.'),
  received: msg('سجّلنا إن المكافأة وصلت.'),
  reported: msg('سجّلنا البلاغ وهنراجعه.'),
  work: msg('بعتنا تسليمك للمدرب.'),
};

async function load(token: string) {
  try {
    const [a, p] = await Promise.all([myInternApplications(token), myPlacements(token)]);
    return { applications: unwrapForPage(a, HERE), placements: unwrapForPage(p, HERE) };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

function Terms({ p, loc }: { p: Placement; loc: Loc }) {
  const { t } = loc;
  const total = p.stipends.reduce((sum, s) => sum + s.amount, 0);
  return (
    <ul className="terms">
      <li>{t('من {a} لـ {b}', { a: dateLabel(p.starts_on, loc) ?? '', b: dateLabel(p.ends_on, loc) ?? '' })}</li>
      <li>
        <strong>{t('المكافأة: {n} جنيه في الشهر', { n: numberLabel(p.stipend_monthly, loc) })}</strong>
      </li>
      <li>
        {t('الدفعات: {list}', {
          list: p.stipends
            .map((s) => t('{n} يوم {date}', { n: numberLabel(s.amount, loc), date: dateLabel(s.due_on, loc) ?? '' }))
            .join(' · '),
        })}
      </li>
      <li>
        <strong>{t('الإجمالي: {n} جنيه', { n: numberLabel(total, loc) })}</strong>
      </li>
    </ul>
  );
}

export default async function MyInternships({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const data = await load(await requireAccessToken(HERE));
  const doneKey = typeof sp.done === 'string' ? DONE[sp.done] : undefined;
  const done = doneKey ? t(doneKey) : undefined;
  return (
    <main className="card-page">
      <h1>{t('تدريبي')}</h1>
      <p className="crumb">
        <Link href="/internships">{t('شوف التدريبات')}</Link>
      </p>
      {sp.applied ? (
        <p className="notice" role="status">
          {t('طلبك اتبعت.')}
        </p>
      ) : null}
      {done ? (
        <p className="notice" role="status">
          {done}
        </p>
      ) : null}
      {sp.problem ? (
        <p className="error" role="alert">
          {sp.problem === 'work' ? t('اكتب اسم التسليم ولينك يبدأ بـ https.') : t('مقدرناش نكمّل. جرّب تاني.')}
        </p>
      ) : null}
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل تدريباتك دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <>
          {data.placements.map((p) => (
            <section key={p.id} className={`panel ${p.status === 'pending_terms' ? 'decision' : ''}`}>
              {p.status === 'pending_terms' ? (
                <>
                  <h2>{t('اتقبلت! راجع الشروط قبل ما تبدأ')}</h2>
                  <Terms p={p} loc={loc} />
                  <form action={acceptTermsAction} className="form">
                    <input type="hidden" name="id" value={p.id} />
                    <button className="button" type="submit">
                      {t('موافق، أبدأ')}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <div className="row-head">
                    <h2>{t('تدريبك')}</h2>
                    <span className="pill on">{t(PLACEMENT_STATUS[p.status] ?? p.status)}</span>
                  </div>
                  <Terms p={p} loc={loc} />
                  <h3>{t('المكافآت')}</h3>
                  <ul className="rows">
                    {p.stipends.map((s) => (
                      <li key={s.id} className="row-head">
                        <p>
                          {t('دفعة {no}: {amount} جنيه — {status}', {
                            no: numberLabel(s.period_no, loc),
                            amount: numberLabel(s.amount, loc),
                            status: t(STIPEND_STATUS[s.status] ?? s.status),
                          })}
                        </p>
                        {s.status === 'due' || s.status === 'marked_paid' ? (
                          <form action={stipendAction} className="inline-form">
                            <input type="hidden" name="id" value={s.id} />
                            <button className="button secondary" type="submit" name="received" value="yes">
                              {t('وصلتني')}
                            </button>
                            {s.status === 'marked_paid' ? (
                              <button className="button secondary danger" type="submit" name="received" value="no">
                                {t('ما وصلتش')}
                              </button>
                            ) : null}
                          </form>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  {p.status === 'active' ? (
                    <form action={workAction} className="form">
                      <input type="hidden" name="id" value={p.id} />
                      <h3>{t('سلّم شغلك')}</h3>
                      <label htmlFor={`t-${p.id}`}>{t('اسم التسليم')}</label>
                      <input id={`t-${p.id}`} name="title" type="text" maxLength={200} />
                      <label htmlFor={`l-${p.id}`}>{t('اللينك (https)')}</label>
                      <input id={`l-${p.id}`} name="link" type="text" dir="ltr" maxLength={500} />
                      <button className="button" type="submit">
                        {t('ابعت للمدرب')}
                      </button>
                    </form>
                  ) : null}
                  {p.deliverables.length ? (
                    <ul className="rows">
                      {p.deliverables.map((d) => (
                        <li key={d.id}>
                          {d.title} — {d.accepted === null ? t('مستني المراجعة') : d.accepted ? t('اتقبل') : t('محتاج تعديل')}
                          {d.mentor_feedback ? `: ${d.mentor_feedback}` : ''}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              )}
            </section>
          ))}
          <h2>{t('طلباتي')}</h2>
          {data.applications.length === 0 ? (
            <p className="hint">{t('لسه ما قدّمتش على تدريب.')}</p>
          ) : (
            <ul className="panel rows" aria-label={t('طلبات التدريب')}>
              {data.applications.map((a) => (
                <li key={a.id}>
                  {t(APPLICATION_STATUS[a.status])} — {dateLabel(a.created_at, loc)}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
