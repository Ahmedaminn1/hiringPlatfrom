import { msg } from '../../../lib/i18n/lang';
import Link from 'next/link';
import { getDashboard, loadForPage } from '../../../lib/company';
import { jobStatusLabel, numberLabel, type Loc } from '../../../lib/labels';
import { Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('المؤشرات — وظفني') };
}

// The kinds the API sends (organization.service.ts) with the words for them and the screen that handles each. The link the API sends
// is an API path, not a screen of ours, so it is not used.
const ACTIONS: Record<string, { label: string; href: string }> = {
  new_applications: { label: msg('طلبات جديدة مستنية مراجعتك'), href: '/employer' },
  interviews_to_mark: { label: msg('مقابلات محتاجة تسجيل حضور'), href: '/employer' },
  hide_events_to_answer: { label: msg('وظايف مخفية مستنية ردك'), href: '/employer/hidden-jobs' },
  jobs_expiring_soon: { label: msg('وظايف قربت تنتهي'), href: '/employer' },
};
const decimal = (loc: Loc) => new Intl.NumberFormat(loc.lang === 'en' ? 'en-GB' : 'ar-EG', { maximumFractionDigits: 1 });
const n = (v: number | null | undefined, unit: string, loc: Loc) =>
  v === null || v === undefined ? loc.t('لسه مفيش قياس كفاية') : `${decimal(loc).format(v)} ${unit}`;

export default async function DashboardPage() {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/dashboard';
  const token = await requireStaffToken(here);
  const { data: d, forbidden } = await loadForPage(getDashboard(token), here);
  return (
    <main className="wide">
      <div className="page-head">
        <h1>{t('المؤشرات')}</h1>
        <Link className="button" href="/employer/jobs/new">
          {t('+ وظيفة جديدة')}
        </Link>
      </div>
      {!d ? (
        <Unavailable here={here} forbidden={forbidden} what={t('المؤشرات')} />
      ) : (
        <>
          <section aria-label={t('الأرقام')}>
            <dl className="metrics">
              <div className="metric main-metric">
                <dt>{t('الوقت لحد قايمة مختصرة مؤهلة')}</dt>
                <dd>{n(d.time_to_qualified_shortlist_days, t('يوم'), loc)}</dd>
                {d.baseline_time_to_shortlist_days !== null ? (
                  <dd className="metric-note">{t('قبل المنصة: {n} يوم', { n: decimal(loc).format(d.baseline_time_to_shortlist_days) })}</dd>
                ) : null}
              </div>
              <div className="metric">
                <dt>{t('ساعات موارد بشرية اتوفرت')}</dt>
                <dd>{n(d.hr_hours_saved, t('ساعة'), loc)}</dd>
              </div>
              <div className="metric">
                <dt>{t('حضور المقابلات')}</dt>
                <dd>{n(d.interview_attendance_pct, t('في المية'), loc)}</dd>
              </div>
              <div className="metric">
                <dt>{t('استمرار المعيّنين بعد 90 يوم')}</dt>
                <dd>
                  {d.retention_90d
                    ? t('{a} من {b}', { a: numberLabel(d.retention_90d.retained, loc), b: numberLabel(d.retention_90d.total, loc) })
                    : t('لسه مفيش قياس كفاية')}
                </dd>
              </div>
            </dl>
            <p className="hint">{t('كل رقم من القياس الفعلي، ولو مفيش بيانات كفاية بنقولك بدل ما نخمّن.')}</p>
          </section>

          <section className="panel" aria-label={t('محتاج تتصرف فيه')}>
            <h2>{t('محتاج قرارك')}</h2>
            {d.action_items.length === 0 ? (
              <p>{t('مفيش حاجة مستنياك دلوقتي.')}</p>
            ) : (
              <ul className="actions-list">
                {d.action_items.map((a, i) => (
                  <li key={a.kind} className={`tone-${i % 3}`}>
                    <Link href={ACTIONS[a.kind]?.href ?? '/employer'}>
                      {t(ACTIONS[a.kind]?.label ?? 'شغل محتاج متابعة')}: {numberLabel(a.count, loc)}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {d.jobs?.length ? (
            <section className="panel" aria-label={t('وظايفك')}>
              <h2>{t('وظايفك')}</h2>
              <ul className="rows">
                {d.jobs.map((j) => (
                  <li key={j.id}>
                    <div className="row-head">
                      <h3>
                        <Link href={`/employer/jobs/${j.id}`}>{j.title}</Link>
                      </h3>
                      <span className="pill off">{t(jobStatusLabel(j.status))}</span>
                    </div>
                    <ul className="counts">
                      <li>
                        <strong>{numberLabel(j.applications, loc)}</strong> {t('قدّموا')}
                      </li>
                      <li>
                        <strong>{numberLabel(j.new_applications, loc)}</strong> {t('جداد')}
                      </li>
                      <li>
                        <strong>{numberLabel(j.shortlisted, loc)}</strong> {t('في القايمة المختصرة')}
                      </li>
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
