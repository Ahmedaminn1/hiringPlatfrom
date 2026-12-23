'use client';

import { Children, useRef, useState, type ReactNode } from 'react';
import { useLoc } from '../lib/i18n/client';
import { numberLabel } from '../lib/labels';
import { MIcon } from './material-icons';

/** One application at a time, moved by the arrows, the dots or a swipe. */
export function AppCarousel({ children }: { children: ReactNode }) {
  const loc = useLoc();
  const { t } = loc;
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    const slide = el?.children[i];
    if (!el || !slide) return;
    // Measured between the two boxes, so it is right whichever way the page reads.
    el.scrollBy({ left: slide.getBoundingClientRect().left - el.getBoundingClientRect().left, behavior: 'smooth' });
  };

  return (
    <div className="pro-slides" role="group" aria-roledescription="carousel" aria-label={t('طلباتك')}>
      <div
        className="pro-slides-track"
        ref={track}
        onScroll={(e) => setAt(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}
      >
        {slides.map((slide, i) => (
          <div key={i} className="pro-slide" inert={i !== at}>
            {slide}
          </div>
        ))}
      </div>
      {slides.length > 1 ? (
        <div className="pro-slides-nav">
          <button type="button" aria-label={t('الطلب اللي قبل')} disabled={at === 0} onClick={() => go(at - 1)}>
            <MIcon name="arrow_back" size={18} />
          </button>
          {slides.length <= 6 ? (
            <span className="pro-dots">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={t('الطلب {n}', { n: numberLabel(i + 1, loc) })}
                  aria-current={i === at}
                  onClick={() => go(i)}
                />
              ))}
            </span>
          ) : null}
          <span aria-live="polite">{t('{n} من {total}', { n: numberLabel(at + 1, loc), total: numberLabel(slides.length, loc) })}</span>
          <button type="button" aria-label={t('الطلب اللي بعد')} disabled={at === slides.length - 1} onClick={() => go(at + 1)}>
            <MIcon name="arrow_forward" size={18} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
