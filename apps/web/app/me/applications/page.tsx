import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { getMyQuota, listMyApplications, unwrapForPage, type MyApplication } from '../../../lib/candidate';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { requireAccessToken } from '../../../lib/session';
import { logout, withdraw } from './actions';
import { Progress } from './progress';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('طلباتي — وظفني') };
}

type Params = Record<string, string | string[] | undefined>;
const PROBLEMS: Record<string, string> = {
  not_withdrawable: msg('الطلب ده مينفعش يتسحب في حالته الحالية.'),
  failed: msg('مقدرناش نسحب الطلب. جرّب تاني.'),
  bad_request: msg('الطلب مش صح.'),
};

export default async function MyApplications({ searchParams }: { searchParams: Promise<Params> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const here = '/me/applications';
  const token = await requireAccessToken(here);

  let items: MyApplication[] | null = null;
  let quota: { used: number; weekly_limit: number; resets_at: string | null } | null = null;
  try {
    items = unwrapForPage(await listMyApplications(token), here);
    const q = await getMyQuota(token);
    quota = q.ok ? q.data : null;
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'applications_load_failed', reason: e.message, status: e.status }));
  }

  const problemKey = typeof sp.problem === 'string' ? PROBLEMS[sp.problem] : undefined;
  const problem = problemKey ? t(problemKey) : undefined;
  const show = sp.show === 'open' || sp.show === 'ended' ? sp.show : 'all';
  const ended = (a: MyApplication) => ['hired', 'rejected', 'offer_declined', 'withdrawn', 'job_closed'].includes(a.status);
  const shown = items?.filter((a) => show === 'all' || ended(a) === (show === 'ended')) ?? [];
  const tabs = [
    { key: 'all', label: t('الكل'), count: items?.length ?? 0 },
    { key: 'open', label: t('شغّالة'), count: items?.filter((a) => !ended(a)).length ?? 0 },
    { key: 'ended', label: t('منتهية'), count: items?.filter(ended).length ?? 0 },
  ];
  return (
    <main className="applications-page">
      <h1>{t('طلباتي')}</h1>
      <nav className="me-nav" aria-label={t('حسابي')}>
        <Link href="/me/profile">{t('ملفي')}</Link>
        <Link href="/me/saved">{t('المحفوظة')}</Link>
        <Link href="/me/internships">{t('تدريبي')}</Link>
        <Link href="/me/onboarding">{t('استلامي')}</Link>
        <Link href="/me/account?reset=1">{t('الباسورد')}</Link>
        <Link href="/me/privacy">{t('بياناتي وخصوصيتي')}</Link>
      </nav>
      {sp.applied ? (
        <p className="notice" role="status">
          {t('الطلب اتبعت. هتلاقيه هنا وتتابع حالته.')}
        </p>
      ) : null}
      {sp.withdrawn ? (
        <p className="notice" role="status">
          {t('سحبنا الطلب.')}
        </p>
      ) : null}
      {problem ? (
        <p className="error" role="alert">
          {problem}
        </p>
      ) : null}
      {quota ? (
        <p className="quota">
          {t('حصتك الأسبوعية: {used} من {limit}', { used: numberLabel(quota.used, loc), limit: numberLabel(quota.weekly_limit, loc) })}
          {dateLabel(quota.resets_at, loc) ? ` — ${t('بتتجدد {date}', { date: dateLabel(quota.resets_at, loc) ?? '' })}` : ''}
        </p>
      ) : null}

      {!items ? (
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمّل طلباتك دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href={here}>
            {t('حاول تاني')}
          </Link>
        </section>
      ) : items.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{t('لسه ما قدّمتش على أي وظيفة.')}</p>
          <Link className="button" href="/jobs">
            {t('شوف الوظايف')}
          </Link>
        </section>
      ) : (
        <>
          <nav className="filters" aria-label={t('حالة الطلبات')}>
            {tabs.map((t) => (
              <Link key={t.key} href={t.key === 'all' ? here : `${here}?show=${t.key}`} aria-current={show === t.key ? 'page' : undefined}>
                {t.label} ({numberLabel(t.count, loc)})
              </Link>
            ))}
          </nav>
          {shown.length === 0 ? <p className="hint">{t('مفيش طلبات هنا.')}</p> : null}
          <ul className="plain" aria-label={t('طلباتك')}>
            {shown.map((a) => (
              <li key={a.id} className="job">
                <h2>
                  <Link href={`/jobs/${encodeURIComponent(a.job.slug)}`}>{a.job.title}</Link>
                </h2>
                <p className="company">{a.job.company_name ?? t('شركة غير معلنة')}</p>
                <p className="status">{t(a.status_label_ar)}</p>
                <Progress status={a.status} />
                {a.status === 'offer' ? (
                  <Link className="button secondary" href="/me/profile#offers">
                    {t('شوف العرض واردّ عليه')}
                  </Link>
                ) : null}
                {a.status === 'interview_scheduled' ? (
                  <Link className="button secondary" href="/me/profile#interviews">
                    {t('شوف المقابلات')}
                  </Link>
                ) : null}
                {a.submitted_at ? <p className="facts">{t('اتبعت {date}', { date: dateLabel(a.submitted_at, loc) ?? '' })}</p> : null}
                <p className="crumb">
                  <Link href={`/me/applications/${a.id}/talent-pool`}>{t('بنك مواهب الشركة')}</Link>
                </p>
                {a.can_withdraw ? (
                  <details className="withdraw">
                    <summary>{t('سحب الطلب')}</summary>
                    <p>{t('لو سحبت الطلب، الحصة مش هترجع. متأكد؟')}</p>
                    <form action={withdraw}>
                      <input type="hidden" name="id" value={a.id} />
                      <button className="button secondary" type="submit">
                        {t('أيوه، اسحب الطلب')}
                      </button>
                    </form>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}
      <form action={logout}>
        <button className="button secondary" type="submit">
          {t('خروج')}
        </button>
      </form>
    </main>
  );
}
