import { call } from './candidate';

export interface SavedJob {
  id: string;
  slug: string;
  title: string;
  company_name: string | null;
  city: string;
  employment_type: string;
  expires_at: string | null;
  saved_at: string;
  listed: boolean;
}

export const listSavedJobs = (token: string) => call<{ items: SavedJob[] }>('/v1/me/saved-jobs', { token });
export const savedJobIds = (ids: string[], token: string) =>
  call<{ ids: string[] }>(`/v1/me/saved-jobs/ids?ids=${encodeURIComponent(ids.join(','))}`, { token });
export const saveJob = (id: string, token: string) =>
  call<{ saved: boolean }>(`/v1/me/saved-jobs/${encodeURIComponent(id)}`, { method: 'PUT', token });
export const unsaveJob = (id: string, token: string) =>
  call<{ saved: boolean }>(`/v1/me/saved-jobs/${encodeURIComponent(id)}`, { method: 'DELETE', token });

/** Ids of the jobs on a page that the signed-in visitor saved. Any failure (not signed in, API down) is "none": the button just shows "save". */
export async function savedAmong(ids: string[], token: string | undefined): Promise<Set<string>> {
  if (!token || ids.length === 0) return new Set();
  try {
    const r = await savedJobIds(ids.slice(0, 50), token);
    return new Set(r.ok ? r.data.ids : []);
  } catch {
    return new Set();
  }
}
