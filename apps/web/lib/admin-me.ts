import { cache } from 'react';
import { requireAdminToken } from './admin-session';
import { call } from './candidate';

export interface AdminMe {
  full_name: string;
  department: string;
  role: 'admin' | 'senior_admin';
  permissions: string[];
}

export const getAdminMe = (token: string) => call<AdminMe>('/v1/admin/me', { token });

/** The signed-in admin, asked once per request. null when it could not be asked. */
export const adminMe = cache(async (): Promise<AdminMe | null> => {
  const token = await requireAdminToken('/admin');
  return getAdminMe(token).then(
    (r) => (r.ok ? r.data : null),
    () => null,
  );
});

// These only decide what is drawn; the API is what refuses. So an unanswered question draws everything.
export const isOwner = (me: AdminMe | null): boolean => !me || me.role === 'senior_admin';
export const can = (me: AdminMe | null, permission: string): boolean => isOwner(me) || Boolean(me?.permissions.includes(permission));
