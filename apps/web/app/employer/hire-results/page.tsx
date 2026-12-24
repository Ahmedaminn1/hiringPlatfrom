import { listHireResults, loadForPage } from '../../../lib/company';
import { dateLabel, hireResultLabel } from '../../../lib/labels';
import { Flash, NotReady, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { hireOutcomeAction } from '../account-actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('نتايج التعيين — وظفني') };
}

const COUNT_ORDER = ['pending', 'retained_successful', 'retained_not_successful', 'not_retained', 'not_measurable'];

export default async function HireResults({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/hire-results';
  const token = await requireStaffToken(here);
  const sp = await searchParams;
  const { data, forbidden, notReady } = await loadForPage(listHireResults(token), here, { missingIsNotReady: true });
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('نتايج التعيين')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {t('النتيجة بتتحسب في المنصة بتعريف واحد. اللي كمل مش بالضرورة ناجح، وإحنا مش بنخمن النجاح.')}
      </p>
      <Flash sp={sp} done={{ saved: t('سجلنا تقييم الـ 90 يوم.') }} />
      {notReady ? (
        <NotReady what={t('نتايج التعيين')} />
      ) : !data ? (
        forbidden ? (
          <section className="state" role="alert">
            <p>{t('نتايج التعيين متاحة لصاحب الشركة ومسؤول التوظيف بس.')}</p>
          </section>
        ) : (
          <Unavailable here={here} forbidden={false} what={t('نتايج التعيين')} />
        )
      ) : data.items.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{t('لسه مفيش تعيينات ليها نتيجة.')}</p>
        </section>
      ) : (
        <>
          <ul className="facts" aria-label={t('الملخص')}>
            {COUNT_ORDER.filter((k) => data.counts[k]).map((k) => (
              <li key={k}>
                {t(hireResultLabel(k))}: {new Intl.NumberFormat('ar-EG').format(data.counts[k] ?? 0)}
              </li>
            ))}
          </ul>
          <ul className="grid grid-cols-1 gap-gutter-md" aria-label={t('التعيينات')}>
            {data.items.map((h) => (
              <li
                key={h.decision_id}
                className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
              >
                <p className="status">{t(hireResultLabel(h.result))}</p>
                <p className="facts">{t('ميعاد تقييم الـ 90 يوم: {date}', { date: dateLabel(h.due_at, loc) ?? '' })}</p>
                {h.result === 'pending' ? (
                  <details>
                    <summary>{t('سجل تقييم الـ 90 يوم')}</summary>
                    <form action={hireOutcomeAction} className="form">
                      <input type="hidden" name="id" value={h.decision_id} />
                      <fieldset data-required>
                        <legend>{t('الموظف لسه شغال؟')}</legend>
                        <label className="check">
                          <input type="radio" name="still_employed" value="yes" /> {t('أيوه')}
                        </label>
                        <label className="check">
                          <input type="radio" name="still_employed" value="no" /> {t('لأ')}
                        </label>
                      </fieldset>
                      <p className="font-body text-body-md text-light-on-surface-variant">{t('لو لسه شغال:')}</p>
                      <label htmlFor={`pp-${h.decision_id}`}>{t('عدى فترة التجربة؟')}</label>
                      <select id={`pp-${h.decision_id}`} name="passed_probation" defaultValue="">
                        <option value="">—</option>
                        <option value="yes">{t('أيوه')}</option>
                        <option value="no">{t('لأ')}</option>
                        <option value="no_probation">{t('مفيش فترة تجربة')}</option>
                      </select>
                      <label htmlFor={`mt-${h.decision_id}`}>{t('حقق الأهداف المتفق عليها؟')}</label>
                      <select id={`mt-${h.decision_id}`} name="met_targets" defaultValue="">
                        <option value="">—</option>
                        <option value="yes">{t('أيوه')}</option>
                        <option value="partially">{t('جزئيا')}</option>
                        <option value="no">{t('لأ')}</option>
                        <option value="no_targets">{t('مفيش أهداف متفق عليها')}</option>
                      </select>
                      <p className="font-body text-body-md text-light-on-surface-variant">{t('لو مشي:')}</p>
                      <label htmlFor={`lb-${h.decision_id}`}>{t('مين اللي أنهى الشغل؟')}</label>
                      <select id={`lb-${h.decision_id}`} name="left_by" defaultValue="">
                        <option value="">—</option>
                        <option value="employee">{t('الموظف')}</option>
                        <option value="company">{t('الشركة')}</option>
                      </select>
                      <label htmlFor={`lr-${h.decision_id}`}>{t('السبب')}</label>
                      <select id={`lr-${h.decision_id}`} name="leave_reason" defaultValue="">
                        <option value="">—</option>
                        <option value="better_offer">{t('عرض أحسن')}</option>
                        <option value="schedule_location">{t('المواعيد أو المكان')}</option>
                        <option value="performance">{t('الأداء')}</option>
                        <option value="personal">{t('ظروف شخصية')}</option>
                        <option value="unknown">{t('مش معروف')}</option>
                        <option value="other">{t('حاجة تانية')}</option>
                      </select>
                      <label htmlFor={`nt-${h.decision_id}`}>{t('ملاحظة (اختياري)')}</label>
                      <textarea id={`nt-${h.decision_id}`} name="note" rows={3} maxLength={1000} />
                      <button className="button" type="submit">
                        {t('سجل التقييم')}
                      </button>
                    </form>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
