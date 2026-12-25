/**
 * Where the Meta Pixel may run. An allow list, because the pixel sends the full address to Facebook:
 * personal links (/a, /i, /o, staff setup, unsubscribe) carry a secret in it, and account, employer
 * and admin pages are nobody else's business.
 */
const PUBLIC_PATHS = [
  /^\/$/,
  /^\/jobs(\/[^/]+(\/(apply|company))?)?$/,
  /^\/internships(\/[^/]+(\/apply)?)?$/,
  /^\/(companies\/join|salaries|privacy|terms|login|cv)$/,
];

export function pixelAllowed(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => p.test(pathname));
}

const CONTACT = /\S@\S|\p{Nd}(?:[\s-]*\p{Nd}){7,}/u;

/** An address whose search part holds an email or a phone number, in English or Arabic digits. */
export const holdsContact = (search: string): boolean => [...new URLSearchParams(search).values()].some((v) => CONTACT.test(v));
