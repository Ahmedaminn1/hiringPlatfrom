'use client';

import { useEffect } from 'react';

const NON_FIELD = new Set(['hidden', 'submit', 'button', 'reset', 'image', 'file']);

/** How many fields the person fills in: a form with one (a code, a search box) may still submit on Enter. */
function fieldCount(form: HTMLFormElement): number {
  let n = 0;
  for (const el of Array.from(form.elements)) {
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) n++;
    else if (el instanceof HTMLInputElement && !NON_FIELD.has(el.type)) n++;
  }
  return n;
}

/** Forms that should send on Enter: sign-in (has a password), search and filters (GET), a single field, or one marked data-enter-submit. */
function sendsOnEnter(form: HTMLFormElement, input: HTMLInputElement): boolean {
  if (form.querySelector('input[type="password"]')) return true;
  if (form.method.toLowerCase() === 'get' || form.matches('[role="search"], [data-enter-submit]')) return true;
  if (input.autocomplete === 'one-time-code') return true;
  return fieldCount(form) <= 1;
}

/**
 * Enter inside a field of a long form (a job, a profile, an application) must not send the whole form by accident.
 * The send button still does, and Enter keeps its normal job in text areas and on buttons.
 */
export function EnterGuard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
      const t = e.target;
      if (!(t instanceof HTMLInputElement) || NON_FIELD.has(t.type)) return;
      const form = t.form;
      if (!form || sendsOnEnter(form, t)) return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return null;
}
