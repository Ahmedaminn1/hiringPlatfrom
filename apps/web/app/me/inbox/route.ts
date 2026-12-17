import { myInbox } from '../../../lib/inbox';
export const dynamic = 'force-dynamic';
export async function GET() { return Response.json(await myInbox(), { headers: { 'cache-control': 'no-store' } }); }
