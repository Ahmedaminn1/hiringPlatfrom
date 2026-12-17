import { myInbox } from '../../../lib/inbox';

// What waits for the signed-in candidate, for the bell in the header. Never cached; signed out gives zeros.
export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(await myInbox(), { headers: { 'cache-control': 'no-store' } });
}
