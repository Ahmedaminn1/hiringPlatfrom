import Link from 'next/link';
import { getSettings } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { INTERNSHIP_STATUS, listAdminInternships } from '../../../lib/internships';
import { CATEGORY_LABELS } from '../../../lib/job-form';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { launchAction, programAction } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'دفعات التدريب — وظفني', robots: { index: false, follow: false } };

export default async function AdminInternships({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const here = '/admin/internships';
  const settings = await loadForAdmin(here, getSettings);
  const items = await loadForAdmin(here, listAdminInternships);
  const launched = settings?.internships_public_enabled === true;
  return (
    <main>
      <h1>دفعات التدريب</h1>
      <p>افتح دفعة جديدة، والشركات تضيف تدريباتها جواها. الصفحة العامة بتظهر بس لما الإطلاق يتفعّل.</p>
      <Outcome sp={sp} done="تمام، اتسجّل." />
      <section className="panel" aria-labelledby="launch">
        <h2 id="launch">الإطلاق للجمهور</h2>
        <p>
          {launched
            ? 'التدريب المدفوع ظاهر للجمهور. الدفعة بتظهر لما يبقى فيها شركات منشورة كفاية.'
            : 'التدريب المدفوع لسه مقفول عن الجمهور: صفحة «التدريب» بتقول «هيتفتح قريبًا».'}
        </p>
        <form action={launchAction} className="inline-form">
          <input type="hidden" name="on" value={launched ? '0' : '1'} />
          <button className={launched ? 'button secondary danger' : 'button'} type="submit">
            {launched ? 'اقفل التدريب عن الجمهور' : 'افتح التدريب للجمهور'}
          </button>
        </form>
        <p className="hint">لمشرف أول بس، وبيتسجل في سجل العمليات.</p>
      </section>
      <section aria-labelledby="all">
        <h2 id="all">كل التدريبات</h2>
        {!items ? (
          <p className="error" role="alert">
            مقدرناش نحمّل التدريبات دلوقتي. جرّب تاني.
          </p>
        ) : items.length === 0 ? (
          <section className="state">
            <p>مفيش شركة ضافت تدريب لسه.</p>
          </section>
        ) : (
          <ul className="panel rows" aria-label="كل التدريبات">
            {items.map((i) => (
              <li key={i.id} className="row-head">
                <div>
                  <h3>{i.title}</h3>
                  <p className="hint">
                    {i.company_name} · {i.program_title ?? 'من غير دفعة'} · يبدأ {dateLabel(i.starts_on)} · {numberLabel(i.seats)} أماكن ·{' '}
                    {numberLabel(i.stipend_monthly)} جنيه في الشهر
                  </p>
                </div>
                <span className={`pill ${i.status === 'published' ? 'on' : 'off'}`}>{INTERNSHIP_STATUS[i.status]}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="hint">
          الصفحة اللي الجمهور هيشوفها: <Link href="/internships">التدريب المدفوع</Link>
        </p>
      </section>
      <h2>افتح دفعة جديدة</h2>
      <form action={programAction} className="form">
        <label htmlFor="title">اسم الدفعة</label>
        <input id="title" name="title" type="text" maxLength={120} required />
        <label htmlFor="slug">الرابط (حروف إنجليزي صغيرة وشرطة)</label>
        <input id="slug" name="slug" type="text" dir="ltr" pattern="[a-z0-9\-]{3,60}" required />
        <label htmlFor="category">القطاع</label>
        <select id="category" name="category" defaultValue="content">
          {Object.entries(CATEGORY_LABELS).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
        <label htmlFor="starts_on">تاريخ البداية</label>
        <input id="starts_on" name="starts_on" type="date" dir="ltr" required />
        <label htmlFor="weeks">عدد الأسابيع (4 لـ 12)</label>
        <input id="weeks" name="weeks" type="text" inputMode="numeric" dir="ltr" defaultValue="8" />
        <label htmlFor="max_companies">أقصى عدد شركات</label>
        <input id="max_companies" name="max_companies" type="text" inputMode="numeric" dir="ltr" defaultValue="5" />
        <label htmlFor="max_interns">أقصى عدد متدربين</label>
        <input id="max_interns" name="max_interns" type="text" inputMode="numeric" dir="ltr" defaultValue="12" />
        <label htmlFor="shared_session">الجلسة المشتركة (اختياري)</label>
        <input id="shared_session" name="shared_session" type="text" maxLength={300} />
        <button className="button" type="submit">
          افتح الدفعة
        </button>
      </form>
    </main>
  );
}
