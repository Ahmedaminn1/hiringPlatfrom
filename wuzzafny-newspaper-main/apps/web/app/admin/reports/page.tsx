import { msg } from '../../../lib/i18n/lang';
import { getReports } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { dateTimeLabel, reportReasonLabel } from '../../../lib/labels';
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
  return (
    <main>
      <h1>{t('البلاغات')}</h1>
      <Outcome sp={sp} done={t('القرار اتسجّل.')} />
      {!all ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل البلاغات دلوقتي. جرّب تاني.')}
        </p>
      ) : open.length === 0 ? (
        <p className="hint">{t('مفيش بلاغات مفتوحة.')}</p>
      ) : (
        <ul className="plain">
          {open.map((r) => (
            <li key={r.id} className="job">
              <h2>
                {t(TARGETS[r.target_kind] ?? r.target_kind)}: {t(reportReasonLabel(r.reason_code))}
              </h2>
              <p>
                {r.priority === 1 ? `${t('أولوية عالية.')} ` : ''}
                {r.overdue ? `${t('متأخر.')} ` : ''}
                {dateTimeLabel(r.created_at, loc)}
              </p>
              {r.body ? <p>{r.body}</p> : null}
              {/* The API gives only ids for what was reported. */}
              <p className="hint" dir="ltr">
                {r.job_id ?? r.company_id ?? ''}
              </p>
              <form action={decideReportAction} className="form">
                <input type="hidden" name="id" value={r.id} />
                <label htmlFor={`n-${r.id}`}>{t('سبب القرار')}</label>
                <textarea id={`n-${r.id}`} name="note" rows={3} required minLength={10} maxLength={2000} />
                <button className="button" type="submit" name="decision" value="upheld">
                  {t('البلاغ صحيح')}
                </button>
                <button className="button secondary" type="submit" name="decision" value="dismissed">
                  {t('ارفض البلاغ')}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
