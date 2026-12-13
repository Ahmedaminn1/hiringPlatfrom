import { redirect } from 'next/navigation';
import { ApiError } from '../../../lib/api';
import { getMyAccount } from '../../../lib/candidate';
import { safeNext } from '../../../lib/safe-path';
import { requireAccessToken } from '../../../lib/session';
import { AccountForm } from './account-form';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'حسابي — وظفني' };

export default async function Account({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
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
  return (
    <main className="auth">
      <h1>{reset ? 'باسورد جديد' : 'اعمل حسابك'}</h1>
      <p>
        {reset
          ? 'اكتب باسورد جديد. بعد كده تدخل بيه مع الإيميل أو الموبايل.'
          : 'تأكدنا من رقمك. كمّل بياناتك مرة واحدة، وبعد كده تدخل بالإيميل أو الموبايل والباسورد.'}
      </p>
      <AccountForm next={next} name={account.full_name ?? ''} email={account.email ?? ''} reset={reset} />
    </main>
  );
}
