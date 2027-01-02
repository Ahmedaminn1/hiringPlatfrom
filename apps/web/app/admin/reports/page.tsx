import { OwnText } from '../../own-text';
import { msg } from '../../../lib/i18n/lang';
import Link from 'next/link';
import { getAdminAudit, getAppeals, getReports } from '../../../lib/admin';
import { auditActionLabel } from '../../../lib/audit-labels';
import { loadForAdmin } from '../../../lib/admin-page';
import { adminMe, can } from '../../../lib/admin-me';
import { appealKindLabel, dateLabel, dateTimeLabel, reportReasonLabel } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { decideReportAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('البلاغات — وظفني'), robots: { index: false, follow: false } };
}

const TARGETS: Record<string, string> = { job: msg('وظيفة'), company: msg('شركة'), candidate: msg('مرشح') };

export default async function Reports({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const all = await loadForAdmin('/admin/reports', getReports);
  const open = all?.filter((r) => r.status !== 'decided') ?? [];
  const me = await adminMe();
  const decides = can(me, 'reports.manage');
  const listed = can(me, 'appeals.view') ? await loadForAdmin('/admin/reports', getAppeals) : null;
  const appeals = listed?.filter((a) => a.status === 'submitted' || a.status === 'in_review') ?? [];
  const audit = can(me, 'audit.view') ? ((await loadForAdmin('/admin/reports', (tk) => getAdminAudit(tk))) ?? []) : [];
  const openCount = open.length + appeals.length;
  const th = 'px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md';
  const td = 'px-gutter-lg py-4 font-body text-body-md text-light-on-surface';
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <header className="area-band flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('البلاغات')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('متابعة البلاغات المفتوحة، اعتراضات الشركات، وسجل المراجعة')}
          </p>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start tabular-nums">
          {t('{n} مفتوح', { n: openCount })}
        </span>
      </header>
      <section
        aria-label={t('ملخص المفتوح')}
        className="w-full overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest"
      >
        <table className="w-full text-right border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th scope="col" className={th}>
                {t('النوع')}
              </th>
              <th scope="col" className={th}>
                {t('التفاصيل')}
              </th>
              <th scope="col" className={th}>
                {t('الحالة')}
              </th>
              <th scope="col" className={th}>
                {t('الإجراء')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {openCount === 0 ? (
              <tr>
                <td className={td} colSpan={4}>
                  {t('مفيش حاجة مفتوحة دلوقتي.')}
                </td>
              </tr>
            ) : null}
            {open.map((r) => (
              <tr key={r.id}>
                <td className={td}>
                  {t('بلاغ')}: {t(reportReasonLabel(r.reason_code))}
                </td>
                <td className={td}>
                  {t(TARGETS[r.target_kind] ?? r.target_kind)} · {dateTimeLabel(r.created_at, loc)}
                </td>
                <td className={td}>{r.overdue ? t('متأخر.') : t('قيد الفحص')}</td>
                <td className={td}>
                  <a
                    href={`#r-${r.id}`}
                    className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
                  >
                    {t('قرر')}
                  </a>
                </td>
              </tr>
            ))}
            {appeals.map((a) => (
              <tr key={a.id}>
                <td className={td}>
                  {t('اعتراض')}: {t(appealKindLabel(a.kind))}
                </td>
                <td className={td}>{t('آخر ميعاد للرد {date}', { date: dateLabel(a.due_at, loc) ?? '' })}</td>
                <td className={td}>{a.overdue ? t('متأخر') : t('مستني الرد')}</td>
                <td className={td}>
                  <Link
                    href="/admin/appeals"
                    className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
                  >
                    {t('افتح')}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Outcome sp={sp} done={t('القرار اتسجل.')} />
      {!all ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل البلاغات دلوقتي. جرب تاني.')}
        </p>
      ) : open.length === 0 ? (
        <p className="rounded-lg border border-light-outline-variant p-gutter-lg text-light-on-surface-variant">
          {t('مفيش بلاغات مفتوحة.')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md">
          {open.map((r) => (
            <li
              key={r.id}
              id={`r-${r.id}`}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t(TARGETS[r.target_kind] ?? r.target_kind)}: {t(reportReasonLabel(r.reason_code))}
              </h2>
              <p>
                {r.priority === 1 ? `${t('أولوية عالية.')} ` : ''}
                {r.overdue ? `${t('متأخر.')} ` : ''}
                {dateTimeLabel(r.created_at, loc)}
              </p>
              {r.body ? <OwnText text={r.body} /> : null}
              {/* The API gives only ids for what was reported. */}
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {r.job_id ? t('رقم الوظيفة: {id}', { id: r.job_id }) : r.company_id ? t('رقم الشركة: {id}', { id: r.company_id }) : ''}
              </p>
              {decides ? (
                <form action={decideReportAction} className="form">
                  <input type="hidden" name="id" value={r.id} />
                  {r.job_id ? <input type="hidden" name="job_id" value={r.job_id} /> : null}
                  <label htmlFor={`n-${r.id}`}>{t('سبب القرار')}</label>
                  <textarea id={`n-${r.id}`} name="note" rows={3} required minLength={10} maxLength={2000} />
                  {r.job_id ? (
                    <button className="button" type="submit" name="decision" value="remove_job">
                      {t('امسح الوظيفة')}
                    </button>
                  ) : null}
                  <button className={r.job_id ? 'button secondary' : 'button'} type="submit" name="decision" value="upheld">
                    {t('البلاغ صحيح')}
                  </button>
                  <button className="button secondary" type="submit" name="decision" value="dismissed">
                    {t('ارفض البلاغ')}
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {audit.length > 0 ? (
        <section className="flex flex-col gap-gutter-md" aria-labelledby="audit-h">
          <h2 id="audit-h" className="font-headline text-headline-md text-light-on-surface">
            {t('آخر العمليات')}
          </h2>
          <ul className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest divide-y divide-light-outline-variant">
            {audit.slice(0, 5).map((r) => (
              <li
                key={r.id}
                className="px-gutter-lg py-3.5 flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-md"
              >
                <span>{t(auditActionLabel(r.action))}</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">{dateTimeLabel(r.at, loc)}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/audit"
            className="inline-flex items-center min-h-[44px] self-start font-label text-label-md text-light-primary hover:underline"
          >
            {t('كل السجل')}
          </Link>
        </section>
      ) : null}
    </main>
  );
}
