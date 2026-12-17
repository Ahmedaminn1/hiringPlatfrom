import { listPublicJobs, type JobsPage } from '../../lib/api';
import { FreelanceMarket } from '../../features/freelance/freelance-market';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'سوق العمل الحر — وظفني' };

type Params = { q?: string | string[]; cursor?: string | string[] };
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) || undefined;

export default async function Freelance({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const q = first(params.q)?.slice(0, 100);
  const cursor = first(params.cursor);
  let page: JobsPage | null = null;
  try { page = await listPublicJobs({ employment_type: 'freelance', q, cursor }); } catch { /* The page provides a retry. */ }
  return <FreelanceMarket page={page} query={q} />;
}
