/**
 * Where the Meta Pixel may run. An allow list, because the pixel sends the full address to Facebook:
 * personal links (/a, /i, /o, staff setup, unsubscribe) carry a secret in it, and account, employer
 * and admin pages are nobody else's business.
 */
const PUBLIC_PATHS = [
  /^\/$/,
  /^\/jobs(\/[^/]+(\/(apply|company))?)?$/,
  /^\/internships(\/[^/]+(\/apply)?)?$/,
  /^\/(companies\/join|salaries|privacy|terms|login)$/,
];

export function pixelAllowed(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => p.test(pathname));
}
