'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react';

/** The list follows the filters as they are typed or picked. Without scripts the form is sent by its button. */
export function AutoSearch({ action, label, children }: { action: string; label: string; children: ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const form = useRef<HTMLFormElement>(null);
  const waiting = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The boxes follow the address after "clear filters" or going back; the one being typed in is left alone.
  useEffect(() => {
    for (const el of Array.from(form.current?.elements ?? []))
      if ((el instanceof HTMLInputElement || el instanceof HTMLSelectElement) && el !== document.activeElement)
        el.value = params.get(el.name) ?? '';
  }, [params]);
  useEffect(() => () => clearTimeout(waiting.current), []);

  const search = () => {
    clearTimeout(waiting.current);
    const query = new URLSearchParams();
    for (const [k, v] of new FormData(form.current!)) if (typeof v === 'string' && v.trim()) query.set(k, v.trim());
    router.replace(query.size ? `${action}?${query}` : action, { scroll: false });
  };
  const changed = (e: FormEvent) => {
    clearTimeout(waiting.current);
    // A list is picked once; a name is typed letter by letter, so it waits for a pause.
    if (e.target instanceof HTMLSelectElement) search();
    else waiting.current = setTimeout(search, 350);
  };
  return (
    <form
      ref={form}
      action={action}
      method="get"
      className="cvs-filters"
      role="search"
      aria-label={label}
      onInput={changed}
      onSubmit={(e) => {
        e.preventDefault();
        search();
      }}
    >
      {children}
    </form>
  );
}
