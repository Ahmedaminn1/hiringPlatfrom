import { getPublicPrograms } from './internships';

let cache: { at: number; on: boolean } | undefined;

/** Whether the public internships page is open yet. The API answers 404 until the admin turns it on; remembered for a minute so the header does not ask on every page. */
export async function internshipsOpen(): Promise<boolean> {
  const now = Date.now();
  if (cache && now - cache.at < 60_000) return cache.on;
  let on: boolean;
  try {
    on = (await getPublicPrograms()).ok;
  } catch {
    on = cache?.on ?? false;
  }
  cache = { at: now, on };
  return on;
}
