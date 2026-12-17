'use client';

import { useEffect } from 'react';

/** Play while the visitor edits a text field, including mobile keyboards. */
export function TypingSound() {
  useEffect(() => {
    const audio = new Audio('/audio/writing.mp3');
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0.4;
    audio.load();
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let editing = false;
    const stop = () => { editing = false; if (timeout) clearTimeout(timeout); audio.pause(); };
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return (target instanceof HTMLInputElement && ['text', 'search', 'email', 'tel', 'url', 'password', 'number'].includes(target.type)) || target instanceof HTMLTextAreaElement || target.isContentEditable;
    };
    const play = () => {
      editing = true;
      if (audio.paused) void audio.play().then(() => { if (!editing) audio.pause(); }).catch(() => {});
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(stop, 1200);
    };
    const onInput = (event: Event) => { if (event.isTrusted && isEditable(event.target)) play(); };
    const onFocus = (event: FocusEvent) => {
      if (isEditable(event.target) && audio.readyState === 0) audio.load();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.isTrusted || !isEditable(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key?.length === 1 || event.key === 'Backspace' || event.key === 'Delete') play();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('input', onInput);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('focusout', stop);
    return () => { document.removeEventListener('keydown', onKeyDown); document.removeEventListener('input', onInput); document.removeEventListener('focusin', onFocus); document.removeEventListener('focusout', stop); stop(); };
  }, []);
  return null;
}
