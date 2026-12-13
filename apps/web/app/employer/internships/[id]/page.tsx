import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unwrapForCompanyPage } from '../../../../lib/company';
import { APPLICATION_STATUS, INTERNSHIP_STATUS, PAY_METHODS, internApplications, listInternships } from '../../../../lib/internships';
import { dateLabel, numberLabel } from '../../../../lib/labels';
import { requireStaffToken } from '../../../../lib/staff-session';
import { EmployeeFlash } from '../../employees/flash';
import { UUID } from '../../employees/staff-act';
import { internDecisionAction } from './actions';
import { InternContactBox } from './contact-box';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'متقدمين التدريب — وظفني' };

export default async function InternApplicants({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const sp = await searchParams;
  const here = `/employer/internships/${id}`;
  const token = await requireStaffToken(here);
  const item = unwrapForCompanyPage(await listInternships(token), here).find((i) => i.id === id);
  if (!item) notFound();
  const list = unwrapForCompanyPage(await internApplications(id, token), here);
  return (
    <main className="wide">
      <p className="crumb">
        <Link href="/employer/internships">← التدريب المدفوع</Link>
      </p>
      <div className="row-head">
        <h1>{item.title}</h1>
        <span className={`pill ${item.status === 'published' ? 'on' : 'off'}`}>{INTERNSHIP_STATUS[item.status]}</span>
      </div>
      <EmployeeFlash sp={sp} done="اتسجّل." />
      {sp.saved ? (
        <p className="notice" role="status">
          حفظنا التعديل.
        </p>
      ) : null}
      {sp.published ? (
        <p className="notice" role="status">
          التدريب اتنشر.
        </p>
      ) : null}
      <section className="panel" aria-labelledby="details">
        <h2 id="details">تفاصيل التدريب</h2>
        {item.description ? <p className="prose">{item.description}</p> : null}
        <p className="hint">
          يبدأ {dateLabel(item.starts_on)} · {numberLabel(item.weeks)} أسابيع · {numberLabel(item.seats)} أماكن
          {item.hours_per_week ? ` · ${numberLabel(item.hours_per_week)} ساعة في الأسبوع` : ''}
        </p>
        <p className="hint">
          المكافأة {numberLabel(item.stipend_monthly)} جنيه في الشهر
          {item.stipend_method ? ` (${PAY_METHODS[item.stipend_method as keyof typeof PAY_METHODS] ?? item.stipend_method})` : ''}
        </p>
        {item.entry_task ? (
          <>
            <h3>مهمة الدخول</h3>
            <p className="prose">{item.entry_task}</p>
          </>
        ) : null}
        {item.learning_plan && item.learning_plan.length > 0 ? (
          <>
            <h3>خطة التعلّم</h3>
            <ul className="plain">
              {item.learning_plan.map((o, n) => (
                <li key={n}>
                  أسبوع {numberLabel(o.week_from)}–{numberLabel(o.week_to)}: {o.title} ← {o.deliverable}
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {item.status === 'draft' ? (
          <Link className="button" href={`${here}/edit`}>
            عدّل التدريب وانشره
          </Link>
        ) : (
          <p className="hint">التدريب منشور، فالشروط ثابتة. لو محتاج تغيير كلّم فريق المنصة.</p>
        )}
      </section>
      <h2>المتقدمين للتدريب</h2>
      {list.length === 0 ? (
        <section className="state">
          <p>لسه محدش قدّم.</p>
        </section>
      ) : (
        <ul className="plain" aria-label="متقدمين التدريب">
          {list.map((a, n) => (
            <li key={a.id} className="panel">
              <div className="row-head">
                <h3>{a.candidate_name ?? `متقدم ${numberLabel(n + 1)}`}</h3>
                <span className={`pill ${a.status === 'accepted' ? 'on' : 'off'}`}>{APPLICATION_STATUS[a.status]}</span>
              </div>
              <p className="hint">
                {a.city ? `${a.city} · ` : ''}قدّم {dateLabel(a.created_at)}
              </p>
              {a.motivation ? <p>{a.motivation}</p> : null}
              {a.entry_task_answer ? (
                <>
                  <h4>مهمة الدخول</h4>
                  <p className="prose">{a.entry_task_answer}</p>
                </>
              ) : null}
              {a.status === 'accepted' ? <InternContactBox internship={id} application={a.id} /> : null}
              {a.status === 'submitted' || a.status === 'shortlisted' ? (
                <form action={internDecisionAction} className="inline-form">
                  <input type="hidden" name="internship" value={id} />
                  <input type="hidden" name="application" value={a.id} />
                  <button className="button" type="submit" name="decision" value="accept">
                    اقبله
                  </button>
                  {a.status === 'submitted' ? (
                    <button className="button secondary" type="submit" name="decision" value="shortlist">
                      ضمّه للقايمة المختصرة
                    </button>
                  ) : null}
                  <button className="button secondary danger" type="submit" name="decision" value="reject">
                    ارفض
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
