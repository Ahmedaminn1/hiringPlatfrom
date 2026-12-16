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
  return (
    <main>
      <h1>{t('الاشتراك')}</h1>
      <Flash sp={sp} done={{ cancelled: t('وقّفنا التجديد. الاشتراك بيفضل شغال لحد آخر الفترة.') }} />
      {!s ? (
        <Unavailable here={here} forbidden={forbidden} what={t('الاشتراك')} />
      ) : (
        <>
          <p className="status plan-banner">
            {s.plan.name_ar} — {t(subscriptionStatusLabel(s.status))}
            {s.founding_partner ? ` (${t('شريك مؤسس')})` : ''}
          </p>
          {lapsed ? (
            <p className="notice" role="status">
              {t('الاشتراك انتهى. الوظايف المنشورة بتفضل ظاهرة، لكن مينفعش تنشر جديد لحد ما تجدد. كلّم فريق الدعم للتجديد.')}
            </p>
          ) : null}
          <p>{t('الفترة بتخلص: {date}', { date: dateLabel(s.current_period_end, loc) ?? '' })}</p>
          {s.cancelled_at ? <p>{t('التجديد موقوف من {date}.', { date: dateLabel(s.cancelled_at, loc) ?? '' })}</p> : null}
          <h2>{t('حدود الباقة')}</h2>
          <ul className="limits">
            {s.plan.max_open_jobs !== undefined ? <li>{t('وظايف مفتوحة: {n}', { n: numberLabel(s.plan.max_open_jobs, loc) })}</li> : null}
            {s.plan.max_team_members !== undefined ? (
              <li>{t('أعضاء الفريق: {n}', { n: numberLabel(s.plan.max_team_members, loc) })}</li>
            ) : null}
            {s.plan.monthly_applicants_limit !== undefined ? (
              <li>{t('متقدمين في الشهر: {n}', { n: numberLabel(s.plan.monthly_applicants_limit, loc) })}</li>
            ) : null}
            {s.plan.monthly_sms_limit !== undefined ? (
              <li>{t('رسائل SMS في الشهر: {n}', { n: numberLabel(s.plan.monthly_sms_limit, loc) })}</li>
            ) : null}
          </ul>
          {!s.cancelled_at && !lapsed ? (
            <details className="withdraw">
              <summary>{t('إيقاف التجديد')}</summary>
              <p>{t('الاشتراك هيفضل شغال لحد آخر الفترة وبعدها مش هيتجدد. متأكد؟')}</p>
              <form action={cancelSubscriptionAction}>
                <button className="button secondary" type="submit">
                  {t('أيوه، وقّف التجديد')}
                </button>
              </form>
            </details>
          ) : null}
        </>
      )}
    </main>
  );
}
