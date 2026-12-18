import Link from 'next/link';
import { getJobAlerts } from '../../../lib/job-alerts';
import { getLangAndT } from '../../../lib/i18n/server';
import { requireAccessToken } from '../../../lib/session';
import { JobAlertsBox } from '../profile/job-alerts-box';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('تنبيهات الوظايف — وظفني') };
}

export default async function MyAlerts({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const sp = await searchParams;
  const token = await requireAccessToken('/me/alerts');
  const alerts = await getJobAlerts(token).catch(() => null);
  return (
    <main className="wide">
      <h1>{t('تنبيهات الوظايف')}</h1>
      <p className="hint">
        <Link href="/me/profile">{t('← ملفي')}</Link>
      </p>
      <JobAlertsBox alerts={alerts?.ok ? alerts.data : null} result={typeof sp.alerts === 'string' ? sp.alerts : undefined} />
    </main>
  );
}
