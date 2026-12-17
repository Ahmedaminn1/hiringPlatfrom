import { listPublicJobs, type JobsQuery, type JobsPage } from '../../../lib/api';
import { JobsBrowser } from './jobs-browser';

export const dynamic = 'force-dynamic';
type Params = Record<string, string | string[] | undefined>;
export default async function Jobs({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const query: JobsQuery = {};
  for (const key of ['q', 'category', 'city', 'employment_type', 'workplace', 'cursor'] as const) {
    const value = params[key];
    query[key] = (Array.isArray(value) ? value[0] : value) || undefined;
  }
  let page: JobsPage | null = null;
  try { page = await listPublicJobs(query); } catch { /* The client shows a retry state. */ }
  return <JobsBrowser initialPage={page} initialQuery={query} />;
}
