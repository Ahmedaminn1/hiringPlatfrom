import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { unwrapForPage } from '../../../lib/candidate';
import { myInternApplications, myPlacements, PLACEMENT_STATUS, STIPEND_STATUS, type Placement } from '../../../lib/internships';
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
  received: msg('سجلنا إن المكافأة وصلت.'),
  reported: msg('سجلنا البلاغ وهنراجعه.'),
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
    <ul className="flex flex-col gap-1 font-body text-body-md text-light-on-surface">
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
    <main className="stitch flex-1 max-w-4xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <header className="pro-title-band">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('تدريبي')}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">{t('متابعة مدة التدريب، المكافآت الشهرية، وتسليم المهام')}</p>
      </header>
      <p>
        <Link
          className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
          href="/internships"
        >
          {t('شوف التدريبات')}
        </Link>
      </p>
      {sp.applied ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('طلبك اتبعت.')}
        </p>
      ) : null}
      {done ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {done}
        </p>
      ) : null}
      {sp.problem ? (
        <p className="error" role="alert">
          {sp.problem === 'work' ? t('اكتب اسم التسليم ولينك يبدأ بـ https.') : t('مقدرناش نكمل. جرب تاني.')}
        </p>
      ) : null}
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل تدريباتك دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          {data.placements.map((p) => (
            <div key={p.id} className="flex flex-col gap-gutter-lg">
              <section
                className={`rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md ${p.status === 'pending_terms' ? 'border-light-primary' : ''}`}
              >
                {p.status === 'pending_terms' ? (
                  <>
                    <h2 className="font-headline text-headline-md text-light-on-surface">{t('اتقبلت! راجع الشروط قبل ما تبدأ')}</h2>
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
                    <div className="flex items-center justify-between gap-gutter-md">
                      <h2 className="font-headline text-headline-md text-light-on-surface">{t('تدريبك')}</h2>
                      <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {t(PLACEMENT_STATUS[p.status] ?? p.status)}
                      </span>
                    </div>
                    <Terms p={p} loc={loc} />
                    <h3 className="font-title text-title-lg text-light-on-surface">{t('المكافآت')}</h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                      {p.stipends.map((s) => (
                        <li
                          key={s.id}
                          className="rounded-lg bg-light-surface-container-low px-4 py-3 flex flex-wrap items-center justify-between gap-gutter-sm"
                        >
                          <p>
                            {t('دفعة {no}: {amount} جنيه — {status}', {
                              no: numberLabel(s.period_no, loc),
                              amount: numberLabel(s.amount, loc),
                              status: t(STIPEND_STATUS[s.status] ?? s.status),
                            })}
                          </p>
                          {s.status === 'due' || s.status === 'marked_paid' ? (
                            <form action={stipendAction} className="flex gap-gutter-xs">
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
                    {p.deliverables.length ? (
                      <ul className="flex flex-col divide-y divide-light-outline-variant">
                        {p.deliverables.map((d) => (
                          <li key={d.id} className="py-3 font-body text-body-md text-light-on-surface">
                            {d.title} — {d.accepted === null ? t('مستني المراجعة') : d.accepted ? t('اتقبل') : t('محتاج تعديل')}
                            {d.mentor_feedback ? `: ${d.mentor_feedback}` : ''}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                )}
              </section>
              {p.status === 'active' ? (
                <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg">
                  <form action={workAction} className="form job-form">
                    <input type="hidden" name="id" value={p.id} />
                    <h3 className="font-title text-title-lg text-light-on-surface">{t('سلم شغلك')}</h3>
                    <div className="jf-grid">
                      <div className="jf-field">
                        <label htmlFor={`t-${p.id}`}>{t('اسم التسليم')}</label>
                        <input id={`t-${p.id}`} name="title" type="text" maxLength={200} />
                      </div>
                      <div className="jf-field">
                        <label htmlFor={`l-${p.id}`}>{t('اللينك (https)')}</label>
                        <input id={`l-${p.id}`} name="link" type="text" dir="ltr" maxLength={500} />
                      </div>
                    </div>
                    <button className="button" type="submit">
                      {t('ابعت للمدرب')}
                    </button>
                  </form>
                </section>
              ) : null}
            </div>
          ))}
        </>
      )}
    </main>
  );
}
