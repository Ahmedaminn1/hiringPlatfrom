import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { clearAdminSession } from '../../../lib/admin-session';
import { safeAdminNext, safeEmployerNext } from '../../../lib/safe-path';
import { clearStaffSession } from '../../../lib/staff-session';

// A company or admin session reached its 45 minutes: drop its cookies, then show the "session ended" page.
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const role = p.get('role') === 'admin' ? 'admin' : 'employer';
  if (role === 'admin') await clearAdminSession();
  else await clearStaffSession();
  const next = role === 'admin' ? safeAdminNext(p.get('next')) : safeEmployerNext(p.get('next'));
  redirect(`/session-expired?role=${role}&next=${encodeURIComponent(next)}`);
}
