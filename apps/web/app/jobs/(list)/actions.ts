'use server';
import { listPublicJobs, type JobsQuery } from '../../../lib/api';
export async function fetchJobs(query: JobsQuery) {
  try { return await listPublicJobs(query); } catch { return null; }
}
