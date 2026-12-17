import { ApiError, listPublicJobs, type PublicJob } from '../lib/api';
import { hasSession } from '../lib/session';
import { myInbox } from '../lib/inbox';
import { HomePage } from '../features/home/home-page';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let jobs: PublicJob[] = [];
  let failed = false;
  try {
    jobs = (await listPublicJobs({})).items.slice(0, 9);
  } catch (error) {
    failed = true;
    console.warn(JSON.stringify({ event: 'home_jobs_load_failed', reason: error instanceof Error ? error.message : 'unknown', status: error instanceof ApiError ? error.status : undefined }));
  }
  const signedIn = await hasSession();
  const inbox = signedIn ? await myInbox() : { offers: 0, interviews: 0, absences: 0 };
  return <HomePage jobs={jobs} failed={failed} signedIn={signedIn} offers={inbox.offers} interviews={inbox.interviews + inbox.absences} />;
}
