import { Named } from '../../../../own-text';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unwrapForCompanyPage } from '../../../../../lib/company';
import { dateLabel, numberLabel } from '../../../../../lib/labels';
import { END_REASONS, getEmployee, getProbation, RATINGS, TARGETS_MET } from '../../../../../lib/post-hire';
import { requireStaffToken } from '../../../../../lib/staff-session';
import { EmployeeFlash } from '../../flash';
import { UUID } from '../../staff-act';
import { decisionAction, reviewAction } from './actions';
import { getLangAndT } from '../../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('فترة التجربة — وظفني') };
}

async function Options({ from }: { from: Record<string, string> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <>
      {Object.entries(from).map(([code, label]) => (
        <option key={code} value={code}>
          {t(label)}
        </option>
      ))}
    </>
  );
}

export default async function ProbationPage({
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
  const here = `/employer/employees/${id}/probation`;
  const token = await requireStaffToken(here);
  const employee = unwrapForCompanyPage(await getEmployee(id, token), here);
  const p = unwrapForCompanyPage(await getProbation(id, token), here);

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href="/employer/employees">{t('→ الموظفين الجداد')}</Link>
      </p>
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">
        <Named text={t('فترة تجربة {name}', { name: employee.full_name })} name={employee.full_name} /> · {employee.job_title}
      </h1>
      {employee.probation_day ? <p>{t('يوم {n} من التجربة', { n: numberLabel(employee.probation_day, loc) })}</p> : null}
      <p>
        <Link href={`/employer/employees/${id}/onboarding`}>{t('قايمة الاستلام')}</Link>
      </p>
      <EmployeeFlash sp={sp} done={t('اتسجل.')} />
      {p.probation_months === 0 ? (
        <section className="state">
          <p>{t('الموظف ده مالوش فترة تجربة.')}</p>
        </section>
      ) : (
        <>
          <div className="reviews">
            {p.reviews.map((r) => (
              <section key={r.id} className="panel" aria-label={t('تقييم يوم {n}', { n: r.day_no })}>
                <div className="row-head">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    {t('تقييم يوم {n}', { n: numberLabel(r.day_no, loc) })}
                  </h2>
                  {r.rating ? <span className={`pill ${r.rating === 'on_track' ? 'on' : 'off'}`}>{t(RATINGS[r.rating] ?? '')}</span> : null}
                </div>
                {r.rating ? (
                  <p>{r.note ?? t('من غير ملاحظة.')}</p>
                ) : (
                  <form action={reviewAction} className="form">
                    <input type="hidden" name="employee" value={id} />
                    <input type="hidden" name="review" value={r.id} />
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {t('ميعاده {date}', { date: dateLabel(r.due_on, loc) ?? '' })}
                    </p>
                    <label htmlFor={`rating-${r.id}`}>{t('ماشي إزاي؟')}</label>
                    <select id={`rating-${r.id}`} name="rating" aria-required="true" defaultValue="">
                      <option value="">{t('اختار')}</option>
                      <Options from={RATINGS} />
                    </select>
                    <label htmlFor={`note-${r.id}`}>{t('ملاحظة (اختياري)')}</label>
                    <textarea id={`note-${r.id}`} name="note" rows={2} maxLength={1000} />
                    <button className="button secondary" type="submit">
                      {t('سجل التقييم')}
                    </button>
                  </form>
                )}
              </section>
            ))}
          </div>

          {employee.targets_text ? (
            <section className="panel">
              <h2 className="font-title text-title-lg text-light-on-surface">{t('الأهداف المتفق عليها في العرض')}</h2>
              <p>{employee.targets_text}</p>
            </section>
          ) : null}

          <section className="panel decision" aria-labelledby="decision">
            <h2 id="decision" className="font-title text-title-lg text-light-on-surface">
              {t('القرار النهائي')}
            </h2>
            {p.decision ? (
              <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md">
                {t('{outcome} يوم {date}. الأهداف: {targets}.', {
                  outcome: p.decision.outcome === 'confirm' ? t('اتثبت') : t('التجربة انتهت'),
                  date: dateLabel(p.decision.decided_at, loc) ?? '',
                  targets: t(TARGETS_MET[p.decision.targets_met] ?? ''),
                })}
              </p>
            ) : (
              <>
                {p.probation_end_date ? (
                  <p className="caution">
                    {t('لازم قبل آخر يوم في التجربة: {date}', { date: dateLabel(p.probation_end_date, loc) ?? '' })}
                  </p>
                ) : null}
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t('القرار مرة واحدة ومايتعدلش. مفيش «تمديد» للتجربة.')}
                </p>
                <form action={decisionAction} className="form">
                  <input type="hidden" name="employee" value={id} />
                  <label htmlFor="targets_met">{t('الأهداف اتحققت؟')}</label>
                  <select id="targets_met" name="targets_met" aria-required="true" defaultValue="">
                    <option value="">{t('اختار')}</option>
                    <Options from={TARGETS_MET} />
                  </select>
                  <label htmlFor="outcome">{t('القرار')}</label>
                  <select id="outcome" name="outcome" aria-required="true" defaultValue="">
                    <option value="">{t('اختار')}</option>
                    <option value="confirm">{t('تثبيت')}</option>
                    <option value="end">{t('إنهاء خلال التجربة')}</option>
                  </select>
                  <label htmlFor="end_reason">{t('سبب الإنهاء (للإنهاء بس)')}</label>
                  <select id="end_reason" name="end_reason" defaultValue="">
                    <option value="">—</option>
                    <Options from={END_REASONS} />
                  </select>
                  <label htmlFor="note">{t('ملاحظة (اختياري)')}</label>
                  <textarea id="note" name="note" rows={3} maxLength={1000} />
                  <button className="button" type="submit">
                    {t('سجل القرار')}
                  </button>
                </form>
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}
