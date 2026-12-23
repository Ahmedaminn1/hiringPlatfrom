import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { getMyAccount } from '../../../lib/candidate';
import { getJobAlerts } from '../../../lib/job-alerts';
import { safeNext } from '../../../lib/safe-path';
import { requireAccessToken } from '../../../lib/session';
import { AccountForm } from './account-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('حسابي — وظفني') };
}

export default async function Account({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const here = `/me/account?${sp.reset === '1' ? 'reset=1&' : ''}next=${encodeURIComponent(next)}`;
  const token = await requireAccessToken(here);
  let account = { has_account: false, full_name: null as string | null, email: null as string | null };
  try {
    const r = await getMyAccount(token);
    if (r.ok) account = r.data;
    else if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(here)}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  // Someone who already has an account only gets here to set a new password (after a code).
  const reset = account.has_account;
  if (reset && sp.reset !== '1') redirect(next);
  // The wording of the email consent comes from the API, so what is agreed to is what is shown.
  const alerts = reset ? null : await getJobAlerts(token).catch(() => null);
  const alertsText = alerts?.ok ? alerts.data.text_ar : null;
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="pro-title-band font-headline text-headline-lg text-light-on-surface">{reset ? t('باسورد جديد') : t('اعمل حسابك')}</h1>
      <p>
        {reset
          ? t('اكتب باسورد جديد. بعد كده تدخل بيه مع الإيميل أو الموبايل.')
          : t('تأكدنا من رقمك. كمل بياناتك مرة واحدة، وبعد كده تدخل بالإيميل أو الموبايل والباسورد.')}
      </p>
      <AccountForm next={next} name={account.full_name ?? ''} email={account.email ?? ''} reset={reset} alertsText={alertsText} />
    </main>
  );
}
