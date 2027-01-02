import { notFound } from 'next/navigation';
import { getLangAndT } from '../../../../lib/i18n/server';
import { msg } from '../../../../lib/i18n/lang';
import { isLinkToken } from '../../../../lib/link-token';
import { SetupForm } from '../../../staff/setup/[token]/setup-form';
import { setAdminPassword } from './actions';

export const dynamic = 'force-dynamic';
// The address holds the credential: keep it out of search engines and out of any Referer header (rule K2).
export const metadata = {
  title: msg('اعمل الباسورد — وظفني'),
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
};

export default async function AdminSetPassword({ params }: { params: Promise<{ token: string }> }) {
  const { t } = await getLangAndT();
  const { token } = await params;
  if (!isLinkToken(token)) notFound();
  return (
    <main className="stitch flex-1 max-w-2xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('اعمل الباسورد بتاعك')}</h1>
      <p>{t('هتدخل بيه على لوحة الإدارة مع إيميلك. اللينك ده بيشتغل مرة واحدة.')}</p>
      <SetupForm token={token} save={setAdminPassword} />
    </main>
  );
}
