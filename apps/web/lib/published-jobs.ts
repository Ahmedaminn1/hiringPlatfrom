import { listPublicJobs, type JobsPage, type PublicJob } from './api';

// A hundred jobs a request; the cap keeps a page inside what a Worker may send for one visit.
const MAX_PAGES = 10;

/** Every published job, newest first. */
export async function publishedJobs(): Promise<PublicJob[]> {
  const items: PublicJob[] = [];
  let cursor: string | undefined;
  for (let i = 0; i < MAX_PAGES; i++) {
    const page: JobsPage = await listPublicJobs({ limit: '100', cursor });
    items.push(...page.items);
    if (!page.next_cursor) break;
    cursor = page.next_cursor;
  }
  return items;
}

export interface HiringCompany {
  name: string;
  industry: string | null;
  /** A job of the company, for its logo and its page. */
  job: { id: string; slug: string };
  hasLogo: boolean;
  /** Its open jobs, newest first. */
  jobs: { slug: string; title: string }[];
}

// The CV page asks on every visit, so the answer is kept for a few minutes.
const KEEP_MS = 5 * 60_000;
let kept: { at: number; jobs: number; companies: HiringCompany[] } | null = null;

/** Who is hiring now, most open jobs first. A company that hides its name is counted in the jobs and not listed. */
export async function hiringNow(): Promise<{ jobs: number; companies: HiringCompany[] }> {
  if (kept && Date.now() - kept.at < KEEP_MS) return kept;
  const all = await publishedJobs();
  const byName = new Map<string, HiringCompany>();
  for (const j of all) {
    if (!j.company_name) continue;
    const company = byName.get(j.company_name) ?? {
      name: j.company_name,
      industry: j.industry ?? null,
      job: { id: j.id, slug: j.slug },
      hasLogo: j.has_logo === true,
      jobs: [],
    };
    company.jobs.push({ slug: j.slug, title: j.title });
    byName.set(j.company_name, company);
  }
  kept = { at: Date.now(), jobs: all.length, companies: [...byName.values()].sort((a, b) => b.jobs.length - a.jobs.length) };
  return kept;
}
