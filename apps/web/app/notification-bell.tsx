'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLoc } from '../lib/i18n/client';
import { numberLabel } from '../lib/labels';

interface Counts {
  offers: number;
  interviews: number;
  absences: number;
  updates: number;
  total: number;
}

const MUTE_KEY = 'bell-muted';
const POLL_MS = 60_000;

/** Two short rising tones. Made with the browser's own audio, so no file is loaded. */
function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [660, 880].forEach((hz, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.16 + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.25);
    });
    setTimeout(() => void ctx.close(), 800);
  } catch {
    // Sound is a bonus: a browser that blocks it still shows the badge.
  }
}

/** The bell in the header: a count of what waits for the candidate (job offers, interviews, answers), refreshed every minute, with a sound when something new arrives. */
export function NotificationBell({ initial }: { initial: Counts }) {
  const loc = useLoc();
  const { t } = loc;
  const [counts, setCounts] = useState<Counts>(initial);
  const [muted, setMuted] = useState(false);
  const seen = useRef(initial.total);
  const mutedRef = useRef(false);
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const m = localStorage.getItem(MUTE_KEY) === '1';
    mutedRef.current = m;
    setMuted(m);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const r = await fetch('/me/inbox', { cache: 'no-store' });
      if (!r.ok) return;
      const next = (await r.json()) as Counts;
      if (next.total > seen.current && !mutedRef.current) chime();
      seen.current = next.total;
      setCounts(next);
    } catch {
      // Offline: keep the last numbers.
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => void refresh(), POLL_MS);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  useEffect(() => {
    const away = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) ref.current.removeAttribute('open');
    };
    document.addEventListener('click', away);
    return () => document.removeEventListener('click', away);
  }, []);

  function toggleMute() {
    const next = !muted;
    mutedRef.current = next;
    setMuted(next);
    localStorage.setItem(MUTE_KEY, next ? '1' : '0');
  }

  const items = [
    { n: counts.offers, href: '/me/offers', text: t('عروض شغل مستنياك') },
    { n: counts.interviews, href: '/me/interviews', text: t('مقابلات مستنية ردك') },
    { n: counts.absences, href: '/me/interviews', text: t('مقابلات فاتتك محتاجة رد') },
    { n: counts.updates, href: '/me/applications', text: t('طلبات حالتها اتغيرت') },
  ].filter((i) => i.n > 0);

  return (
    <details className="bell" ref={ref}>
      <summary aria-label={counts.total > 0 ? t('{n} إشعارات جديدة', { n: counts.total }) : t('الإشعارات')}>
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2 8 2 8H4s2-2 2-8" />
          <path d="M10 21a2 2 0 0 0 4 0" />
        </svg>
        {counts.total > 0 ? <span className="bell-count">{numberLabel(counts.total, loc)}</span> : null}
      </summary>
      <div className="bell-panel" role="region" aria-live="polite" aria-label={t('الإشعارات')}>
        {items.length === 0 ? (
          <p className="hint">{t('مفيش إشعارات جديدة.')}</p>
        ) : (
          items.map((i) => (
            <Link key={i.text} href={i.href} className="bell-row">
              <span>{i.text}</span>
              <span className="acct-count">{numberLabel(i.n, loc)}</span>
            </Link>
          ))
        )}
        <button type="button" className="bell-mute" onClick={toggleMute} aria-pressed={muted}>
          {muted ? t('تشغيل الصوت') : t('كتم الصوت')}
        </button>
      </div>
    </details>
  );
}
