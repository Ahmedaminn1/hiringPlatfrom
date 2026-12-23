'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../lib/i18n/client';
import { MIcon } from './material-icons';

/** A row of categories moved by two arrows. Touch and trackpad scrolling work on it as well. */
export function CategoryRow({ children }: { children: ReactNode }) {
  const t = useT();
  const row = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  // How far from the start, whichever way the page reads: scrollLeft counts down from zero in Arabic.
  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    const gone = Math.abs(el.scrollLeft);
    setEnds({ start: gone < 2, end: gone > el.scrollWidth - el.clientWidth - 2 });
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

  return (
    <div className="pro-row">
      <button type="button" className="pro-arrow" aria-label={t('التخصصات اللي قبل')} disabled={ends.start} onClick={() => move(-1)}>
        <MIcon name="arrow_back" size={22} />
      </button>
      <div className="pro-row-scroll" ref={row} onScroll={measure}>
        {children}
      </div>
      <button type="button" className="pro-arrow" aria-label={t('التخصصات اللي بعد')} disabled={ends.end} onClick={() => move(1)}>
        <MIcon name="arrow_forward" size={22} />
      </button>
    </div>
  );
}
