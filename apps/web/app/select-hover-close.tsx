'use client';

import { useEffect } from 'react';

const GRACE_MS = 250;

/**
 * Chrome and Edge draw our dropdowns as a custom list (see stitch.css). With a mouse, that list closes when the pointer
 * leaves the field and the list, or the page scrolls, instead of staying open until a click elsewhere. Touch and keyboard are left alone.
 */
export function SelectHoverClose() {
  useEffect(() => {
    if (!CSS.supports('appearance', 'base-select')) return;
    let timer: number | undefined;
    const cancel = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };
    const close = (select: HTMLSelectElement) => {
      // The browser has no call to close the list, and blur() or disabling the field leave it open. Dropping out of the
      // customizable look for one frame does dismiss it; the stylesheet's look comes back right after.
      select.style.setProperty('appearance', 'auto', 'important');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => select.style.removeProperty('appearance'));
      });
    };
    // Scrolling the page with the wheel does not move the pointer, so the list would stay open and float away from its field.
    const onScroll = (e: Event) => {
      const open = document.querySelector<HTMLSelectElement>('select:open');
      if (!open || e.target === open) return;
      cancel();
      close(open);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const open = document.querySelector<HTMLSelectElement>('select:open');
      if (!open) return cancel();
      const target = e.target as Element | null;
      if (target && open.contains(target)) return cancel();
      if (timer === undefined)
        timer = window.setTimeout(() => {
          timer = undefined;
          close(open);
        }, GRACE_MS);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      cancel();
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);
  return null;
}
