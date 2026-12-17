'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

let pending: { layer: HTMLElement; destination: string; timeout: number } | undefined;
let turnSound: HTMLAudioElement | undefined;

export function PageTurn() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useEffect(() => {
    const order = ['/', '/jobs', '/internships', '/articles', '/me/applications', '/login'];
    const index = (path: string) => {
      if (path === '/') return 0;
      const found = order.findIndex((part) => part !== '/' && (path === part || path.startsWith(`${part}/`)));
      return found < 0 ? order.length : found;
    };
    const prepare = (destination: string) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const paper = document.querySelector<HTMLElement>('[data-newspaper]');
      if (!paper) return;
      const rect = paper.getBoundingClientRect();
      const layer = document.createElement('div');
      layer.className = `newspaper-turn${index(destination) < index(previous.current) ? ' newspaper-turn-back' : ''}`;
      layer.setAttribute('aria-hidden', 'true');
      layer.inert = true;
      Object.assign(layer.style, { left: `${rect.left}px`, width: `${rect.width}px`, animationPlayState: 'paused' });
      const copy = paper.cloneNode(true) as HTMLElement;
      // The snapshot is only a picture: closed menus keep just their button face, so no stray "Details" labels or duplicate controls appear.
      copy.querySelectorAll('details').forEach((menu) => {
        const face = menu.querySelector('summary');
        const plain = document.createElement('div');
        plain.className = menu.className;
        if (face) {
          const faceCopy = document.createElement('div');
          faceCopy.className = face.className;
          faceCopy.style.cssText = 'display:inline-flex;align-items:center;justify-content:center';
          faceCopy.append(...Array.from(face.childNodes));
          plain.append(faceCopy);
        }
        menu.replaceWith(plain);
      });
      Object.assign(copy.style, {
        width: `${rect.width}px`,
        maxWidth: 'none',
        margin: '0',
        position: 'absolute',
        top: `${rect.top}px`,
        left: '0',
      });
      layer.append(copy);
      if (pending) {
        clearTimeout(pending.timeout);
        pending.layer.remove();
      }
      document.body.append(layer);
      const timeout = window.setTimeout(() => {
        layer.remove();
        if (pending?.layer === layer) pending = undefined;
      }, 30000);
      pending = { layer, destination, timeout };
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const destination = new URL(link.href, location.href);
      if (destination.origin === location.origin && destination.pathname !== location.pathname) prepare(destination.pathname);
    };
    const onPop = () => prepare(location.pathname);
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  useEffect(() => {
    previous.current = pathname;
    if (!pending || pending.destination !== pathname) return;
    const { layer, timeout } = pending;
    pending = undefined;
    clearTimeout(timeout);
    turnSound ??= new Audio('/audio/newspaper-turn.mp3');
    turnSound.currentTime = 0;
    void turnSound.play().catch(() => {});
    requestAnimationFrame(() => {
      layer.style.animationPlayState = 'running';
    });
    window.setTimeout(() => layer.remove(), 1000);
  }, [pathname]);
  return null;
}
