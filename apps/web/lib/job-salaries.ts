// What the published jobs actually pay, by job title. Only salaries a company chose to show are in the public list, so
// hidden ones never reach this. Net and gross are kept apart: they are not the same money.
import { listPublicJobs, type JobsPage, type PublicJob } from './api';

export interface JobSalary {
  title: string;
  basis: 'net' | 'gross';
  min: number;
  max: number;
  /** How many published jobs carry this title. */
  jobs: number;
  /** The job itself when the title is used once; otherwise a search for the title. */
  href: string;
}

// The home page asks on every visit, so the figures are kept for a few minutes.
const KEEP_MS = 5 * 60_000;
// A hundred jobs a request; the cap keeps a page inside what a Worker may send for one visit.
const MAX_PAGES = 10;
let kept: { at: number; rows: JobSalary[] } | null = null;

async function publishedJobs(): Promise<PublicJob[]> {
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

/** Highest paying first. */
export async function jobSalaries(): Promise<JobSalary[]> {
  if (kept && Date.now() - kept.at < KEEP_MS) return kept.rows;
  const byTitle = new Map<string, JobSalary>();
  for (const j of await publishedJobs()) {
    if (!j.salary) continue;
    const title = j.title.trim().replace(/\s+/g, ' ');
    const basis = j.salary.basis === 'gross' ? 'gross' : 'net';
    // "Designer" and "DESIGNER" are the same job to a reader.
    const key = `${title.toLocaleLowerCase()}|${basis}`;
    const row = byTitle.get(key);
    if (row) {
      row.min = Math.min(row.min, j.salary.min);
      row.max = Math.max(row.max, j.salary.max);
      row.jobs += 1;
      row.href = `/jobs?q=${encodeURIComponent(row.title)}`;
    } else {
      byTitle.set(key, { title, basis, min: j.salary.min, max: j.salary.max, jobs: 1, href: `/jobs/${encodeURIComponent(j.slug)}` });
    }
  }
  const rows = [...byTitle.values()].sort((a, b) => b.max - a.max);
  kept = { at: Date.now(), rows };
  return rows;
}
