'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { pixelAllowed } from '../lib/pixel-paths';

const PIXEL_ID = '29503300275993476';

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
  document.head.appendChild(script);
  // No automatic reading of buttons and form fields.
  fbq('set', 'autoConfig', false, PIXEL_ID);
  fbq('init', PIXEL_ID);
  return fbq;
}

export function MetaPixel() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pixelAllowed(pathname)) return;
    // The page someone came from is sent too, and it must not be a private one either.
    const from = document.referrer ? new URL(document.referrer) : null;
    if (from && from.origin === location.origin && !pixelAllowed(from.pathname)) return;
    load()('track', 'PageView');
  }, [pathname]);
  return null;
}
