import { msg } from '../../../lib/i18n/lang';
import Link from 'next/link';
import { MIcon } from '../../material-icons';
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
    <main id="overview" className="stitch">
      <div className="p-4 sm:p-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{t('المؤشرات')}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {t('كل رقم من القياس الفعلي، ولو مفيش بيانات كفاية بنقولك بدل ما نخمّن.')}
            </p>
          </div>
          <Link
            href="/employer/jobs/new"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 min-h-[44px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container self-start"
          >
            <MIcon name="add" size={18} />
            <span>{t('وظيفة جديدة')}</span>
          </Link>
        </header>
        {!d ? (
          <Unavailable here={here} forbidden={forbidden} what={t('المؤشرات')} />
        ) : (
          <>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md" aria-label={t('الأرقام')}>
              <div className="relative overflow-hidden rounded-lg bg-light-primary text-light-on-primary p-gutter-lg flex flex-col gap-gutter-sm">
                <dt className="font-label text-label-md text-light-on-primary">{t('الوقت لحد قايمة مختصرة مؤهلة')}</dt>
                <dd className="font-headline text-headline-md tabular-nums text-light-on-primary">
                  {n(d.time_to_qualified_shortlist_days, t('يوم'), loc)}
                </dd>
                {d.baseline_time_to_shortlist_days !== null ? (
                  <dd className="font-label text-label-sm text-light-secondary-container">
                    {t('قبل المنصة: {n} يوم', { n: decimal(loc).format(d.baseline_time_to_shortlist_days) })}
                  </dd>
                ) : null}
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
                <dt className="font-label text-label-md text-light-on-surface-variant">{t('ساعات موارد بشرية اتوفرت')}</dt>
                <dd className="font-headline text-headline-md tabular-nums text-light-on-surface">{n(d.hr_hours_saved, t('ساعة'), loc)}</dd>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
                <dt className="font-label text-label-md text-light-on-surface-variant">{t('حضور المقابلات')}</dt>
                <dd className="font-headline text-headline-md tabular-nums text-light-on-surface">
                  {n(d.interview_attendance_pct, t('في المية'), loc)}
                </dd>
              </div>
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
                <dt className="font-label text-label-md text-light-on-surface-variant">{t('استمرار المعيّنين بعد 90 يوم')}</dt>
                <dd className="font-headline text-headline-md tabular-nums text-light-on-surface">
                  {d.retention_90d
                    ? t('{a} من {b}', { a: numberLabel(d.retention_90d.retained, loc), b: numberLabel(d.retention_90d.total, loc) })
                    : t('لسه مفيش قياس كفاية')}
                </dd>
              </div>
            </dl>
            <section className="flex flex-col gap-gutter-md" aria-label={t('محتاج تتصرف فيه')}>
              <h2 className="font-headline text-headline-md text-light-on-surface">{t('محتاج قرارك')}</h2>
              {d.action_items.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش حاجة مستنياك دلوقتي.')}</p>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  {d.action_items.map((a) => (
                    <li key={a.kind}>
                      <Link
                        href={ACTIONS[a.kind]?.href ?? '/employer'}
                        className="rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md flex items-center justify-between font-label text-label-lg min-h-[44px]"
                      >
                        <span>{t(ACTIONS[a.kind]?.label ?? 'شغل محتاج متابعة')}</span>
                        <span className="tabular-nums">{numberLabel(a.count, loc)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            {d.jobs?.length ? (
              <section id="company-jobs" className="flex flex-col gap-gutter-md" aria-label={t('وظايفك')}>
                <h2 className="font-headline text-headline-md text-light-on-surface">{t('وظايفك')}</h2>
                <div className="w-full overflow-x-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
                  <table className="w-full text-right border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                          {t('المسمى الوظيفي')}
                        </th>
                        <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                          {t('الحالة')}
                        </th>
                        <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                          {t('قدّموا')}
                        </th>
                        <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                          {t('جداد')}
                        </th>
                        <th scope="col" className="px-gutter-lg py-3.5 text-light-on-surface-variant font-label text-label-md">
                          {t('في القايمة المختصرة')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {d.jobs.map((j) => (
                        <tr key={j.id} className="hover:bg-light-surface-container-low">
                          <td className="px-gutter-lg py-4 font-title text-title-md text-light-on-surface">
                            <Link dir="auto" href={`/employer/jobs/${j.id}`} className="hover:text-light-primary">
                              {j.title}
                            </Link>
                          </td>
                          <td className="px-gutter-lg py-4">
                            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                              {t(jobStatusLabel(j.status))}
                            </span>
                          </td>
                          <td className="px-gutter-lg py-4 font-body text-body-md tabular-nums">{numberLabel(j.applications, loc)}</td>
                          <td className="px-gutter-lg py-4 font-body text-body-md tabular-nums">{numberLabel(j.new_applications, loc)}</td>
                          <td className="px-gutter-lg py-4 font-body text-body-md tabular-nums">{numberLabel(j.shortlisted, loc)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
