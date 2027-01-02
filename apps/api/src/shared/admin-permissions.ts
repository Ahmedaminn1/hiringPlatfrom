// What an admin account may do. The same names are stored on app.admin_users.permissions (migration 084).
export const ADMIN_PERMISSIONS = [
  'companies.view',
  'companies.manage',
  // Not offered on the team page: admin accounts from before it keep asking for a suspension with a senior's approval.
  'companies.stop',
  'applicants.view',
  'applicants.manage',
  'cvs.view',
  'cvs.manage',
  'cvs.delete',
  'reports.view',
  'reports.manage',
  'appeals.view',
  'appeals.manage',
  'deletions.view',
  'verification.view',
  'verification.manage',
  'packages.view',
  'packages.manage',
  'internships.view',
  'internships.manage',
  'whatsapp.view',
  'audit.view',
  'runs.view',
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

/** 'signed_in': any active admin. 'owner': senior admin only. A list: holding any one of them is enough. */
export type AdminNeed = 'signed_in' | 'owner' | readonly AdminPermission[];

type Rule = readonly [method: string, path: string, need: AdminNeed];

// `*` is one path segment. A route that is not listed here is for the owner only, so a new one starts closed.
const RULES: readonly Rule[] = [
  ['GET', 'me', 'signed_in'],

  ['GET', 'companies', ['companies.view', 'verification.view']],
  ['GET', 'companies/*/jobs', ['companies.view']],
  ['GET', 'companies/*/logo', ['companies.view', 'verification.view']],
  ['GET', 'jobs', ['companies.view']],
  ['POST', 'companies', ['companies.manage']],
  ['GET', 'company-leads', ['companies.manage']],
  ['POST', 'companies/*/listed', ['companies.manage']],

  ['GET', 'applicants', ['applicants.view']],
  ['GET', 'applicants/*', ['applicants.view']],
  ['GET', 'jobs/*/applicants', ['applicants.view']],
  ['POST', 'applicants/*/listed', ['applicants.manage']],

  ['GET', 'cv-leads', ['cvs.view']],
  ['POST', 'cv-leads/*/open', ['cvs.view']],
  ['PATCH', 'cv-leads/*', ['cvs.manage']],
  ['DELETE', 'cv-leads/*', ['cvs.delete']],

  ['GET', 'reports', ['reports.view']],
  ['GET', 'jobs/review-queue', ['reports.view']],
  ['POST', 'reports/*/decision', ['reports.manage']],
  ['POST', 'job-hide-events/*/decision', ['reports.manage']],
  // Taking down a reported job. Every other action on this route is the owner's (admin.routes.ts).
  ['POST', 'actions', ['reports.manage', 'companies.stop']],
  ['POST', 'jobs/*/review', ['reports.manage']],

  ['GET', 'appeals', ['appeals.view']],
  ['POST', 'appeals/*/resolve', ['appeals.manage']],

  // Carrying out a deletion stays with the owner: the database refuses anyone else (migration 026).
  ['GET', 'deletion-requests', ['deletions.view']],

  ['GET', 'companies/*/documents', ['verification.view']],
  ['POST', 'company-documents/*/open', ['verification.view']],
  ['POST', 'companies/*/verification-calls', ['verification.manage']],
  ['POST', 'companies/*/verification-decision', ['verification.manage']],
  ['POST', 'companies/*/subscription/trial', ['verification.manage']],
  ['POST', 'companies/*/subscription/payments', ['verification.manage']],

  ['GET', 'plans', ['packages.view', 'companies.view']],
  ['GET', 'companies/*/plan', ['packages.view', 'companies.view']],
  ['POST', 'plans', ['packages.manage']],
  ['PUT', 'plans/*', ['packages.manage']],
  ['PUT', 'companies/*/plan', ['packages.manage']],

  ['GET', 'internships', ['internships.view']],
  ['POST', 'internship-programs', ['internships.manage']],

  // Reading the platform's numbers (no secrets) is needed by two pages; changing them is the owner's.
  ['GET', 'settings', ['whatsapp.view', 'internships.view']],
  ['GET', 'whatsapp/stats', ['whatsapp.view']],
  ['GET', 'audit-log', ['audit.view']],
  ['GET', 'job-runs', ['runs.view']],
];

const segment = (s: string) => (s === '*' ? '[^/]+' : s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const COMPILED = RULES.map(([method, path, need]) => ({
  method,
  pattern: new RegExp(`^/v1/admin/${path.split('/').map(segment).join('/')}$`),
  need,
}));

/** The listed rule for a request, or undefined when there is none. An exact path wins over one with `*`. */
export function listedNeed(method: string, path: string): AdminNeed | undefined {
  const m = method === 'HEAD' ? 'GET' : method;
  const hits = COMPILED.filter((r) => r.method === m && r.pattern.test(path));
  return (hits.find((r) => !r.pattern.source.includes('[^/]+')) ?? hits[0])?.need;
}

export function adminMay(who: { role: string; permissions: readonly string[] }, method: string, path: string): boolean {
  if (who.role === 'senior_admin') return true;
  const need = listedNeed(method, path) ?? 'owner';
  if (need === 'signed_in') return true;
  if (need === 'owner') return false;
  return need.some((p) => who.permissions.includes(p));
}
