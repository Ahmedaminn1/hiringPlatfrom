import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { BASIS, DECLINE_REASONS, getOfferByLink, type OfferForCandidate } from '../../../lib/post-hire';
import { offerResponseAction } from './actions';

export const dynamic = 'force-dynamic';
// The address holds the credential: keep it out of search engines and out of any Referer header (rule K2).
export const metadata = {
  title: 'عرض شغل — وظفني',
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

const CLOSED: Record<string, string> = {
  accepted: 'قبلت العرض. مبروك! الشركة هتتواصل معاك بخطوات الاستلام.',
  declined: 'سجلنا اعتذارك عن العرض.',
  expired: 'العرض ده انتهى. كلم الشركة لو لسه مهتم.',
  withdrawn: 'الشركة سحبت العرض ده.',
};

export default async function OfferByLink({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { token } = await params;
  if (!/^[0-9a-f]{48}$/.test(token)) notFound();
  const sp = await searchParams;

  let offer: OfferForCandidate | null = null;
  try {
    const r = await getOfferByLink(token);
    if (r.ok) offer = r.data;
    else if (r.problem.status === 404 || r.problem.status === 410) notFound();
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    console.error(JSON.stringify({ event: 'offer_link_load_failed', reason: e.message, status: e.status })); // never the token
  }

  if (!offer) {
    return (
      <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-light-on-surface">عرض شغل</h1>
        <section className="state" role="alert">
          <p>مقدرناش نحمل العرض دلوقتي. جرب تاني.</p>
          <Link className="button" href={`/o/${token}`}>
            حاول تاني
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <section className="panel">
        {offer.status === 'sent' ? <p className="kicker">عرض شغل · ينتهي {dateLabel(offer.expires_at)}</p> : null}
        <h1 className="font-headline text-headline-lg text-light-on-surface">{offer.title}</h1>
        <ul className="terms">
          <li>
            <bdi>{offer.company_name}</bdi>
          </li>
          <li>البداية: {dateLabel(offer.start_date)}</li>
          <li>
            المرتب: {numberLabel(offer.salary_amount)} جنيه ({BASIS[offer.salary_basis]})
            {offer.commission_text ? ` + ${offer.commission_text}` : ''}
          </li>
          <li>{offer.schedule_text}</li>
          <li>{offer.probation_months ? `فترة تجربة ${numberLabel(offer.probation_months)} شهور` : 'من غير فترة تجربة'}</li>
          {offer.benefits_text ? <li>{offer.benefits_text}</li> : null}
        </ul>
        <p className="font-body text-body-md text-light-on-surface-variant">{offer.notice_ar}</p>
      </section>

      {sp.problem ? (
        <p className="error" role="alert">
          مقدرناش نسجل ردك. جرب تاني.
        </p>
      ) : null}
      {offer.status !== 'sent' ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {CLOSED[offer.status] ?? 'العرض ده مقفول.'}
        </p>
      ) : (
        <>
          <form action={offerResponseAction} className="form">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="answer" value="accept" />
            <button className="button" type="submit">
              أقبل العرض
            </button>
          </form>
          <details className="withdraw">
            <summary>أعتذر عن العرض</summary>
            <form action={offerResponseAction} className="form">
              <input type="hidden" name="token" value={token} />
              <input type="hidden" name="answer" value="decline" />
              <label htmlFor="reason">السبب (اختياري)</label>
              <select id="reason" name="reason" defaultValue="">
                <option value="">من غير سبب</option>
                {Object.entries(DECLINE_REASONS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <button className="button secondary" type="submit">
                أيوه، أعتذر
              </button>
            </form>
          </details>
        </>
      )}
    </main>
  );
}
