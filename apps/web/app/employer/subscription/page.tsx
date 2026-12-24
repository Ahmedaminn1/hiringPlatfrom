import { getSubscription, loadForPage } from '../../../lib/company';
import { dateLabel, numberLabel, subscriptionStatusLabel } from '../../../lib/labels';
import { Flash, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { cancelSubscriptionAction } from '../account-actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الاشتراك — وظفني') };
}

export default async function SubscriptionPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/subscription';
  const token = await requireStaffToken(here);
  const { data: s, forbidden } = await loadForPage(getSubscription(token), here);
  const sp = await searchParams;
  const lapsed = s && (s.status === 'lapsed' || s.status === 'deleted');
  const limits = [
    s?.plan.job_posts_limit
      ? t('إعلانات الوظايف: استخدمتوا {used} من {limit}', {
          used: numberLabel(s.usage?.job_posts ?? 0, loc),
          limit: numberLabel(s.plan.job_posts_limit, loc),
        })
      : null,
    s?.plan.cv_limit
      ? t('CVs: فتحتوا {used} من {limit}', { used: numberLabel(s.usage?.cvs ?? 0, loc), limit: numberLabel(s.plan.cv_limit, loc) })
      : null,
    s?.plan.max_open_jobs !== undefined && s.plan.max_open_jobs < 100000
      ? t('وظايف مفتوحة: {n}', { n: numberLabel(s.plan.max_open_jobs, loc) })
      : null,
    s?.plan.max_team_members !== undefined ? t('أعضاء الفريق: {n}', { n: numberLabel(s.plan.max_team_members, loc) }) : null,
    s?.plan.monthly_applicants_limit !== undefined && s.plan.monthly_applicants_limit < 100000
      ? t('متقدمين في الشهر: {n}', { n: numberLabel(s.plan.monthly_applicants_limit, loc) })
      : null,
    s?.plan.monthly_sms_limit !== undefined ? t('رسائل SMS في الشهر: {n}', { n: numberLabel(s.plan.monthly_sms_limit, loc) }) : null,
  ].filter((x): x is string => x !== null);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('الاشتراك')}</h1>
      <Flash sp={sp} done={{ cancelled: t('وقفنا التجديد. الاشتراك بيفضل شغال لحد آخر الفترة.') }} />
      {!s ? (
        <Unavailable here={here} forbidden={forbidden} what={t('الاشتراك')} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          <section className="rounded-xl bg-light-primary text-light-on-primary p-gutter-lg flex flex-col gap-gutter-sm">
            <p className="font-headline text-headline-md !text-white">
              {t(s.plan.name_ar)} — {t(subscriptionStatusLabel(s.status))}
              {s.founding_partner ? ` (${t('شريك مؤسس')})` : ''}
            </p>
            <p className="font-label text-label-sm text-light-secondary-container">
              {t('الفترة بتخلص: {date}', { date: dateLabel(s.current_period_end, loc) ?? '' })}
            </p>
            {s.cancelled_at ? (
              <p className="font-label text-label-sm text-light-secondary-container">
                {t('التجديد موقوف من {date}.', { date: dateLabel(s.cancelled_at, loc) ?? '' })}
              </p>
            ) : null}
          </section>
          <div className="lg:col-span-2 flex flex-col gap-gutter-lg">
            {lapsed ? (
              <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
                {t('الاشتراك انتهى. الوظايف المنشورة بتفضل ظاهرة، لكن مينفعش تنشر جديد لحد ما تجدد. كلم فريق الدعم للتجديد.')}
              </p>
            ) : null}
            <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">{t('حدود الباقة')}</h2>
              <ul className="flex flex-col divide-y divide-light-outline-variant">
                {limits.map((x) => (
                  <li key={x} className="py-3 font-body text-body-md text-light-on-surface">
                    {x}
                  </li>
                ))}
              </ul>
            </section>
            {!s.cancelled_at && !lapsed ? (
              <details className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <summary className="cursor-pointer min-h-[44px] inline-flex items-center font-label text-label-lg text-light-error">
                  {t('إيقاف التجديد')}
                </summary>
                <p className="text-body-md text-light-on-surface-variant">
                  {t('الاشتراك هيفضل شغال لحد آخر الفترة وبعدها مش هيتجدد. متأكد؟')}
                </p>
                <form action={cancelSubscriptionAction}>
                  <button className="button secondary" type="submit">
                    {t('أيوه، وقف التجديد')}
                  </button>
                </form>
              </details>
            ) : null}
          </div>
        </div>
      )}
    </main>
  );
}
