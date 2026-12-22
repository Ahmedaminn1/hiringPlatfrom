'use client';

import { useEffect } from 'react';

/** Text a person types follows its own language: English starts on the left, Arabic on the right. Fields that set a direction (email, phone, password) keep it. */
export function AutoDir() {
  useEffect(() => {
    const mark = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) || el.hasAttribute('dir')) return;
      if (el instanceof HTMLInputElement && !['text', 'search'].includes(el.type)) return;
      el.setAttribute('dir', 'auto');
    };
    document.addEventListener('focusin', mark);
    return () => document.removeEventListener('focusin', mark);
  }, []);
  return null;
}
