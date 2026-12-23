'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../lib/i18n/client';
import { MIcon } from './material-icons';

/**
 * A row of cards with two round arrows under it and, between them, a thin bar showing how far along it is. The next card
 * shows at the edge, so it reads as more to come. A swipe or a trackpad moves it too.
 */
export function CardSlider({ children }: { children: ReactNode }) {
  const t = useT();
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ from: 0, size: 1 });

  // Both as shares of the whole row, whichever way the page reads.
  const measure = useCallback(() => {
    const el = row.current;
    if (el) setAt({ from: Math.abs(el.scrollLeft) / el.scrollWidth, size: el.clientWidth / el.scrollWidth });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const move = (step: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const reading = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({ left: step * reading * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  const atStart = at.from < 0.005;
  const atEnd = at.from + at.size > 0.995;

  return (
    <div className="pro-slider">
      <div className="pro-row-scroll" ref={row} onScroll={measure}>
        {children}
      </div>
      <div className="pro-slider-nav">
        <button type="button" className="pro-round" aria-label={t('اللي قبل')} disabled={atStart} onClick={() => move(-1)}>
          <MIcon name="arrow_back" size={22} />
        </button>
        <div className="pro-progress" aria-hidden="true">
          <i style={{ insetInlineStart: `${at.from * 100}%`, inlineSize: `${at.size * 100}%` }} />
        </div>
        <button type="button" className="pro-round" aria-label={t('اللي بعد')} disabled={atEnd} onClick={() => move(1)}>
          <MIcon name="arrow_forward" size={22} />
        </button>
      </div>
    </div>
  );
}
