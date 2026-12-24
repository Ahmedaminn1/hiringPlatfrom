'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { cleanAddress, isOpenPage, TAG_ID } from '../lib/analytics-paths';

/** Only the real site is counted: not localhost, the tests or Preview. */
const LIVE_HOST = 'wuzzafny.com';

let visitsOnly = false;
let sending = false;
let ready: Promise<unknown> | undefined;
let previous: string | undefined;

const queue = (): unknown[] => ((window as unknown as { dataLayer?: unknown[] }).dataLayer ??= []);

/** Google's own snippet: it takes the arguments object, and ignores a plain array. */
const gtag: (...command: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  queue().push(arguments);
};

/**
 * The tag looks at this switch each time it is about to send something, and drops it while the switch is on. The page is
 * checked at that very moment, because the tag also acts by itself after a change of address. Once a page about a person
 * has been open the switch stays on until the next full load: the tag names the page before as the one the visitor came from.
 */
function guard() {
  Object.defineProperty(window, `ga-disable-${TAG_ID}`, {
    configurable: true,
    get: () => {
      visitsOnly ||= !isOpenPage(new URL(location.href));
      return visitsOnly && !sending;
    },
  });
}

function load(): Promise<unknown> {
  if (ready) return ready;
  guard();
  gtag('js', new Date());
  gtag('config', TAG_ID);
  // The tag calls a function it finds in its queue. By then it is done with the line above and acts on the next one at
  // once; right after the script loads it does not yet, and a visit counted there would meet the switch closed again.
  ready = new Promise((done) => queue().push(() => setTimeout(done, 100)));
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`;
  document.head.appendChild(script);
  return ready;
}

/** One visit, with an address and a title that say which page it was and not whose. */
function countVisit(page: string, from: string) {
  sending = true;
  try {
    gtag('event', 'page_view', { page_location: page, page_title: document.title, page_referrer: from });
  } finally {
    sending = false;
  }
}

/** Google Analytics on every page. Open pages are left to the tag; on the others it only hears that the page was opened. */
export function GoogleTag() {
  const pathname = usePathname();
  useEffect(() => {
    if (location.hostname !== LIVE_HOST) return;
    const here = new URL(location.href);
    const page = cleanAddress(here);
    const came = document.referrer ? new URL(document.referrer) : null;
    const inside = came?.origin === here.origin ? came : null;
    const from = previous ?? (inside ? cleanAddress(inside) : document.referrer);
    const first = previous === undefined;
    previous = page;
    visitsOnly ||= !isOpenPage(here) || (inside !== null && !isOpenPage(inside));
    const tag = load();
    if (!visitsOnly) return;
    let left = false;
    // A page opened from inside the site gets its title a moment after its address.
    const settled = setTimeout(
      () =>
        void tag.then(() => {
          if (!left) countVisit(page, from);
        }),
      first ? 0 : 1000,
    );
    return () => {
      left = true;
      clearTimeout(settled);
    };
  }, [pathname]);
  return null;
}
