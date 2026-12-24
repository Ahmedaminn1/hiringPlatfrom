import { msg } from '../../../lib/i18n/lang';
import { getJobRuns } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { dateTimeLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';
import { Chip } from '../../status-chip';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('المهام المجدولة — وظفني'), robots: { index: false, follow: false } };
}

/** The names of the tasks in apps/api/src/jobs/schedule.ts. */
const TASKS: Record<string, string> = {
  expire_jobs: msg('قفل الوظايف اللي مدتها خلصت'),
  queue_interview_reminders: msg('تذكير بمواعيد المقابلات'),
  queue_subscription_reminders: msg('تذكير الشركات بتجديد الاشتراك'),
  queue_verification_reminders: msg('تذكير الشركات بالتوثيق'),
  purge_auth_artifacts: msg('مسح أكواد الدخول القديمة'),
  purge_staff_admin_tokens: msg('مسح لينكات الباسورد المنتهية'),
  purge_idempotency_keys: msg('مسح سجل الطلبات المكررة'),
  purge_expired_employee_documents: msg('مسح مستندات الموظفين المنتهية'),
  close_expired_absences: msg('قفل بلاغات الغياب المنتهية'),
  escalate_overdue_reports: msg('تصعيد البلاغات المتأخرة'),
  enforce_subscription_states: msg('تحديث حالة الاشتراكات'),
  refresh_matches: msg('تحديث ترتيب المتقدمين'),
};

export default async function Runs() {
  const loc = await getLangAndT();
  const { t } = loc;
  const runs = await loadForAdmin('/admin/runs', getJobRuns);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('المهام المجدولة')}</h1>
      {!runs ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل المهام دلوقتي. جرب تاني.')}
        </p>
      ) : runs.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">{t('لسه مفيش مهام اشتغلت.')}</p>
      ) : (
        <ul className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest divide-y divide-light-outline-variant overflow-hidden">
          {runs.map((r) => (
            <li key={r.id} className="p-gutter-md flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <p className="font-title text-title-md text-light-on-surface">{t(TASKS[r.task] ?? r.task)}</p>
                <Chip tone={r.ok === true ? 'good' : r.ok === false ? 'bad' : 'warn'}>
                  {r.ok === true ? t('نجحت') : r.ok === false ? t('فشلت') : t('لسه شغالة')}
                </Chip>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">{dateTimeLabel(r.started_at, loc)}</p>
              {r.error ? <p className="error">{r.error}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
