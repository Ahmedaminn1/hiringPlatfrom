'use client';

import { useEffect, useRef } from 'react';
import { useLang } from '../../lib/i18n/client';

interface Turnstile {
  render(el: HTMLElement, options: Record<string, unknown>): string | undefined;
  remove(id: string): void;
}
type WithTurnstile = Window & { turnstile?: Turnstile };

let loading: Promise<Turnstile> | null = null;
function load(): Promise<Turnstile> {
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => {
      const ready = (window as WithTurnstile).turnstile;
      if (ready) resolve(ready);
      else reject(new Error('turnstile'));
    };
    script.onerror = () => {
      // Asked again the next time the box is drawn.
      loading = null;
      script.remove();
      reject(new Error('turnstile'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Cloudflare's check that a person is sending the form. It posts its answer as `cf-turnstile-response`, good for one try only. */
export function TurnstileBox({ siteKey }: { siteKey: string }) {
  const lang = useLang();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let gone = false;
    let shown: { remove: () => void } | undefined;
    load().then(
      (turnstile) => {
        if (gone || !box.current) return;
        const id = turnstile.render(box.current, {
          sitekey: siteKey,
          language: lang,
          theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
          // The wide one needs 300px, which a small phone does not have.
          size: box.current.clientWidth < 300 ? 'compact' : 'flexible',
        });
        if (id) shown = { remove: () => turnstile.remove(id) };
      },
      () => {},
    );
    return () => {
      gone = true;
      shown?.remove();
    };
  }, [siteKey, lang]);
  return <div ref={box} className="cvp-check" />;
}
