import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { getMyQuota, listMyApplications, unwrapForPage, type MyApplication } from '../../../lib/candidate';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { requireAccessToken } from '../../../lib/session';
import { logout, withdraw } from './actions';
import { BASIS, listMyOffers, type MyOffer } from '../../../lib/post-hire';
import { myOfferAction } from '../profile/offer-actions';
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

  const offersResult = items?.some((a) => a.status === 'offer') ? await listMyOffers(token).catch(() => null) : null;
  const sentOffers: MyOffer[] = offersResult?.ok ? offersResult.data.filter((o) => o.status === 'sent') : [];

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
  const chip =
    'px-3.5 py-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-light-primary';
  return (
    <main id="applications" className="stitch">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-page-margin py-8 flex flex-col gap-gutter-xl">
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{t('طلباتي')}</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{t('تابع حالة كل طلب قدّمت عليه لحظة بلحظة')}</p>
          </div>
          <nav className="flex flex-wrap items-center gap-gutter-sm" aria-label={t('حسابي')}>
            <Link href="/me/profile" className={chip}>
              {t('ملفي')}
            </Link>
            <Link href="/me/saved" className={chip}>
              {t('المحفوظة')}
            </Link>
            <Link href="/me/internships" className={chip}>
              {t('تدريبي')}
            </Link>
            <Link href="/me/onboarding" className={chip}>
              {t('استلامي')}
            </Link>
            <Link href="/me/account?reset=1" className={chip}>
              {t('الباسورد')}
            </Link>
            <Link href="/me/privacy" className={chip}>
              {t('بياناتي وخصوصيتي')}
            </Link>
          </nav>
        </section>
        {sp.applied ? (
          <p
            className="rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md font-label text-label-lg"
            role="status"
          >
            {t('الطلب اتبعت. هتلاقيه هنا وتتابع حالته.')}
          </p>
        ) : null}
        {sp.withdrawn ? (
          <p className="rounded-lg bg-light-surface-variant text-light-primary p-gutter-md font-label text-label-lg" role="status">
            {t('سحبنا الطلب.')}
          </p>
        ) : null}
        {problem ? (
          <p
            className="rounded-lg bg-light-error-container text-light-on-error-container p-gutter-md font-label text-label-lg"
            role="alert"
          >
            {problem}
          </p>
        ) : null}
        {quota ? (
          <p className="font-label text-label-md text-light-on-surface-variant">
            {t('حصتك الأسبوعية: {used} من {limit}', { used: numberLabel(quota.used, loc), limit: numberLabel(quota.weekly_limit, loc) })}
            {dateLabel(quota.resets_at, loc) ? ` — ${t('بتتجدد {date}', { date: dateLabel(quota.resets_at, loc) ?? '' })}` : ''}
          </p>
        ) : null}
        {!items ? (
          <section
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            role="alert"
          >
            <p className="font-body text-body-md text-light-on-surface">{t('مقدرناش نحمّل طلباتك دلوقتي. جرّب تاني.')}</p>
            <Link
              className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
              href={here}
            >
              {t('حاول تاني')}
            </Link>
          </section>
        ) : items.length === 0 ? (
          <section
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            aria-live="polite"
          >
            <p className="font-body text-body-md text-light-on-surface">{t('لسه ما قدّمتش على أي وظيفة.')}</p>
            <Link
              className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
              href="/jobs"
            >
              {t('شوف الوظايف')}
            </Link>
          </section>
        ) : (
          <>
            <nav className="flex flex-wrap items-center gap-gutter-sm" aria-label={t('حالة الطلبات')}>
              {tabs.map((tb) => (
                <Link
                  key={tb.key}
                  href={tb.key === 'all' ? here : `${here}?show=${tb.key}`}
                  aria-current={show === tb.key ? 'page' : undefined}
                  className={`px-4 py-1.5 min-h-[44px] inline-flex items-center rounded-full font-label text-label-md ${show === tb.key ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'}`}
                >
                  {tb.label} ({numberLabel(tb.count, loc)})
                </Link>
              ))}
            </nav>
            {shown.length === 0 ? <p className="font-body text-body-md text-light-on-surface-variant">{t('مفيش طلبات هنا.')}</p> : null}
            <ul className="grid grid-cols-1 gap-gutter-md" aria-label={t('طلباتك')}>
              {shown.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      {a.job.has_logo ? (
                        <img
                          src={`/logo/${a.job.id}`}
                          alt=""
                          width={48}
                          height={48}
                          className="w-12 h-12 rounded-md object-cover bg-white shrink-0"
                        />
                      ) : (
                        <span className="w-12 h-12 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-lg shrink-0">
                          {(a.job.company_name ?? 'W').trim().charAt(0)}
                        </span>
                      )}
                      <div>
                        <h2 className="font-title text-title-lg text-light-on-surface">
                          <Link href={`/jobs/${encodeURIComponent(a.job.slug)}`} className="hover:text-light-primary">
                            {a.job.title}
                          </Link>
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {a.job.company_name ?? t('شركة غير معلنة')}
                          {a.submitted_at ? ` • ${t('اتبعت {date}', { date: dateLabel(a.submitted_at, loc) ?? '' })}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start sm:self-auto">
                      {t(a.status_label_ar)}
                    </span>
                  </div>
                  <Progress status={a.status} />
                  <div className="flex flex-wrap items-center gap-gutter-md">
                    {a.status === 'offer' ? (
                      <>
                        {sentOffers
                          .filter((o) => o.application_id === a.id)
                          .map((o) => (
                            <div
                              key={o.id}
                              className="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                            >
                              <p className="font-title text-title-md text-light-on-surface">{o.title}</p>
                              <ul className="font-body text-body-md text-light-on-surface flex flex-col gap-1">
                                <li>
                                  {t('المرتب: {amount} جنيه ({basis})', {
                                    amount: numberLabel(o.salary_amount, loc),
                                    basis: t(BASIS[o.salary_basis] ?? ''),
                                  })}
                                </li>
                                <li>{t('البداية: {date}', { date: dateLabel(o.start_date, loc) ?? '' })}</li>
                                {o.expires_at ? <li>{t('ينتهي {date}', { date: dateLabel(o.expires_at, loc) ?? '' })}</li> : null}
                              </ul>
                              <form action={myOfferAction}>
                                <input type="hidden" name="offer" value={o.id} />
                                <input type="hidden" name="answer" value="accept" />
                                <button
                                  className="inline-flex items-center min-h-[44px] px-gutter-lg rounded-md bg-light-primary text-light-on-primary font-label text-label-lg"
                                  type="submit"
                                >
                                  {t('أقبل العرض')}
                                </button>
                              </form>
                            </div>
                          ))}
                        <Link
                          className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
                          href="/me/offers"
                        >
                          {t('شوف العرض واردّ عليه')}
                        </Link>
                      </>
                    ) : null}
                    {a.status === 'interview_scheduled' ? (
                      <Link
                        className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
                        href="/me/interviews"
                      >
                        {t('شوف المقابلات')}
                      </Link>
                    ) : null}
                    <Link
                      href={`/me/applications/${a.id}/talent-pool`}
                      className="font-label text-label-md text-light-primary hover:underline"
                    >
                      {t('بنك مواهب الشركة')}
                    </Link>
                  </div>
                  {a.can_withdraw ? (
                    <details className="font-body text-body-md">
                      <summary className="cursor-pointer font-label text-label-md text-light-error min-h-[44px] inline-flex items-center">
                        {t('سحب الطلب')}
                      </summary>
                      <p className="text-light-on-surface-variant py-gutter-sm">{t('لو سحبت الطلب، الحصة مش هترجع. متأكد؟')}</p>
                      <form action={withdraw}>
                        <input type="hidden" name="id" value={a.id} />
                        <button
                          className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
                          type="submit"
                        >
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
          <button
            className="inline-flex items-center px-gutter-lg py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-label-lg hover:bg-light-surface-container-low"
            type="submit"
          >
            {t('خروج')}
          </button>
        </form>
      </div>
    </main>
  );
}
