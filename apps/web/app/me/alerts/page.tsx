import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function MyAlerts({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  redirect(typeof sp.alerts === 'string' ? `/me/saved?alerts=${encodeURIComponent(sp.alerts)}#job-alerts` : '/me/saved#job-alerts');
}
