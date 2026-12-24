'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { holdsContact, pixelAllowed } from '../lib/pixel-paths';
import { PIXEL_COOKIE, PIXEL_EVENTS, type PixelEvent } from '../lib/pixel-events';

const PIXEL_ID = '1473327987762441';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};

function load(): Fbq {
  const w = window as unknown as { fbq?: Fbq; _fbq?: Fbq };
  if (w.fbq) return w.fbq;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  Object.assign(fbq, { queue: [], push: fbq, loaded: true, version: '2.0' });
  // Page views are sent from here only, so the script never reports a private address on its own.
  fbq.disablePushState = true;
  w.fbq = w._fbq = fbq;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  // Meta's files are over 200 KB: they wait until the page is up and the browser is free. Calls made meanwhile are queued.
  const add = () => document.head.appendChild(script);
  const whenIdle = () => (window.requestIdleCallback ? window.requestIdleCallback(add, { timeout: 3000 }) : window.setTimeout(add, 1500));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
  // No automatic reading of buttons and form fields.
  fbq('set', 'autoConfig', false, PIXEL_ID);
  fbq('init', PIXEL_ID);
  return fbq;
}

// The page someone came from is sent too, and it must not be a private one either. Both go with their whole address, so
// nothing is sent while a search holds an email or a phone number.
function allowedHere(pathname: string): boolean {
  if (!pixelAllowed(pathname) || holdsContact(location.search)) return false;
  const from = document.referrer ? new URL(document.referrer) : null;
  return !from || from.origin !== location.origin || (pixelAllowed(from.pathname) && !holdsContact(from.search));
}

function send(event: PixelEvent, data?: Record<string, string>) {
  load()(PIXEL_EVENTS[event] ? 'track' : 'trackCustom', event, ...(data ? [data] : []));
}

// What was done on private pages and is still waiting to be sent.
function sendWaiting() {
  const found = document.cookie.split('; ').find((c) => c.startsWith(`${PIXEL_COOKIE}=`));
  if (!found) return;
  document.cookie = `${PIXEL_COOKIE}=; path=/; max-age=0`;
  for (const name of found.slice(PIXEL_COOKIE.length + 1).split('.')) if (name in PIXEL_EVENTS) send(name as PixelEvent);
}

/** A thing the visitor did on a public page. */
export function trackPixel(event: PixelEvent, data?: Record<string, string>) {
  if (!allowedHere(location.pathname)) return;
  sendWaiting();
  send(event, data);
}

export function MetaPixel() {
  const pathname = usePathname();
  useEffect(() => {
    if (!allowedHere(pathname)) return;
    load()('track', 'PageView');
    sendWaiting();
  }, [pathname]);
  return null;
}
