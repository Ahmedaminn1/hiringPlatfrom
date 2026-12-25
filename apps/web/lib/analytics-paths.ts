import { holdsContact, pixelAllowed } from './pixel-paths';

/** The site's own stream in Google Analytics. It is no secret: Google asks for it to be in the page. */
export const TAG_ID = 'G-20BJJPGQ3E';

/**
 * Google's tag reads more than the address: it looks through the page and its forms, for emails and phone numbers too.
 * These are the pages where nothing is about a person, so there it may work as it comes. The rest are only counted.
 */
export const isOpenPage = (url: URL): boolean =>
  pixelAllowed(url.pathname) && !/\/(login|join|apply|cv)$/.test(url.pathname) && !holdsContact(url.search);

const CAMPAIGN = /^(utm_[a-z_]+|gclid|gbraid|wbraid|dclid)$/;
const WORD = /^[a-z-]{1,20}$/;

/**
 * An address as Google may have it. The secret in a personal link and the number of a record become "id", and of the
 * search part only the name of the ad campaign stays.
 */
export function cleanAddress(url: URL): string {
  const path = pixelAllowed(url.pathname) ? url.pathname : url.pathname.replace(/[^/]+/g, (part) => (WORD.test(part) ? part : 'id'));
  const kept = new URLSearchParams([...url.searchParams].filter(([key]) => CAMPAIGN.test(key))).toString();
  return url.origin + path + (kept && `?${kept}`);
}
