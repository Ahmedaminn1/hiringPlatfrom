import { OwnText } from '../../../own-text';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unwrapForCompanyPage } from '../../../../lib/company';
import { APPLICATION_STATUS, INTERNSHIP_STATUS, PAY_METHODS, internApplications, listInternships } from '../../../../lib/internships';
import { dateLabel, numberLabel } from '../../../../lib/labels';
import { requireStaffToken } from '../../../../lib/staff-session';
import { EmployeeFlash } from '../../employees/flash';
import { UUID } from '../../employees/staff-act';
import { internDecisionAction } from './actions';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('متقدمين التدريب — وظفني') };
}

export default async function InternApplicants({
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
  const here = `/employer/internships/${id}`;
  const token = await requireStaffToken(here);
  const item = unwrapForCompanyPage(await listInternships(token), here).find((i) => i.id === id);
  if (!item) notFound();
  const list = unwrapForCompanyPage(await internApplications(id, token), here);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p>
        <Link href="/employer/internships">{t('→ التدريب المدفوع')}</Link>
      </p>
      <div className="row-head area-band">
        <h1 dir="auto" className="font-headline text-headline-lg text-light-on-surface">
          {item.title}
        </h1>
        <span className={`pill ${item.status === 'published' ? 'on' : 'off'}`}>{t(INTERNSHIP_STATUS[item.status])}</span>
      </div>
      <EmployeeFlash sp={sp} done={t('اتسجل.')} />
      {sp.saved ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('حفظنا التعديل.')}
        </p>
      ) : null}
      {sp.published ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('التدريب اتنشر.')}
        </p>
      ) : null}
      <section className="panel" aria-labelledby="details">
        <h2 id="details" className="font-title text-title-lg text-light-on-surface">
          {t('تفاصيل التدريب')}
        </h2>
        {item.description ? <OwnText text={item.description} className="prose" /> : null}
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('يبدأ {date}', { date: dateLabel(item.starts_on, loc) ?? '' })} · {t('{n} أسابيع', { n: numberLabel(item.weeks, loc) })} ·{' '}
          {t('{n} أماكن', { n: numberLabel(item.seats, loc) })}
          {item.hours_per_week ? ` · ${t('{n} ساعة في الأسبوع', { n: numberLabel(item.hours_per_week, loc) })}` : ''}
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('المكافأة {n} جنيه في الشهر', { n: numberLabel(item.stipend_monthly, loc) })}
          {item.stipend_method ? ` (${t(PAY_METHODS[item.stipend_method as keyof typeof PAY_METHODS] ?? item.stipend_method)})` : ''}
        </p>
        {item.entry_task ? (
          <>
            <h3 className="font-title text-title-md text-light-on-surface">{t('مهمة الدخول')}</h3>
            <p className="prose">{item.entry_task}</p>
          </>
        ) : null}
        {item.learning_plan && item.learning_plan.length > 0 ? (
          <>
            <h3 className="font-title text-title-md text-light-on-surface">{t('خطة التعلم')}</h3>
            <ul className="grid grid-cols-1 gap-gutter-md">
              {item.learning_plan.map((o, n) => (
                <li key={n}>
                  {t('أسبوع {a}–{b}', { a: numberLabel(o.week_from, loc), b: numberLabel(o.week_to, loc) })}: {o.title} ← {o.deliverable}
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {item.status === 'draft' ? (
          <Link className="button" href={`${here}/edit`}>
            {t('عدل التدريب وانشره')}
          </Link>
        ) : (
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('التدريب منشور، فالشروط ثابتة. لو محتاج تغيير كلم فريق المنصة.')}
          </p>
        )}
      </section>
      <h2 className="font-title text-title-lg text-light-on-surface">{t('المتقدمين للتدريب')}</h2>
      {list.length === 0 ? (
        <section className="state">
          <p>{t('لسه محدش قدم.')}</p>
        </section>
      ) : (
        <ul className="plain" aria-label={t('متقدمين التدريب')}>
          {list.map((a, n) => (
            <li key={a.id} className="panel">
              <div className="row-head">
                <h3 className="font-title text-title-md text-light-on-surface">
                  <bdi>{a.candidate_name ?? t('متقدم {n}', { n: numberLabel(n + 1, loc) })}</bdi>
                </h3>
                <span className={`pill ${a.status === 'accepted' ? 'on' : 'off'}`}>{t(APPLICATION_STATUS[a.status])}</span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {a.city ? `${a.city} · ` : ''}
                {t('قدم {date}', { date: dateLabel(a.created_at, loc) ?? '' })}
              </p>
              {a.motivation ? <p>{a.motivation}</p> : null}
              {a.entry_task_answer ? (
                <>
                  <h4>{t('مهمة الدخول')}</h4>
                  <p className="prose">{a.entry_task_answer}</p>
                </>
              ) : null}
              {a.status === 'submitted' || a.status === 'shortlisted' ? (
                <form action={internDecisionAction} className="inline-form">
                  <input type="hidden" name="internship" value={id} />
                  <input type="hidden" name="application" value={a.id} />
                  <button className="button" type="submit" name="decision" value="accept">
                    {t('اقبله')}
                  </button>
                  {a.status === 'submitted' ? (
                    <button className="button secondary" type="submit" name="decision" value="shortlist">
                      {t('ضمه للقايمة المختصرة')}
                    </button>
                  ) : null}
                  <button className="button secondary danger" type="submit" name="decision" value="reject">
                    {t('ارفض')}
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
