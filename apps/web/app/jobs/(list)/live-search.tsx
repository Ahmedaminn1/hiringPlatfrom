'use client';

import { useEffect, useRef, type ComponentProps, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { trackPixel } from '../../meta-pixel';

/** The jobs search form that searches while the person types. Without scripts it is still a plain GET form. */
export function LiveSearchForm(props: ComponentProps<'form'>) {
  const router = useRouter();
  const q = useSearchParams().get('q') ?? '';
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A filter removed by a link changes the address, and the box follows it unless someone is typing in it.
  useEffect(() => {
    const input = form.current?.elements.namedItem('q');
    if (input instanceof HTMLInputElement && input !== document.activeElement) input.value = q;
  }, [q]);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The box searches on every letter, so a search counts once the words have stopped changing.
  useEffect(() => {
    if (!q) return;
    const settled = setTimeout(() => trackPixel('Search', { search_string: q.slice(0, 100) }), 1500);
    return () => clearTimeout(settled);
  }, [q]);

  function search(event: FormEvent<HTMLFormElement>) {
    const typing = event.target instanceof HTMLInputElement;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        if (!form.current) return;
        const next = new URLSearchParams();
        for (const [k, v] of new FormData(form.current)) if (typeof v === 'string' && v.trim()) next.set(k, v.trim());
        router.replace(next.size ? `/jobs?${next}` : '/jobs', { scroll: false });
      },
      // Each letter searches; the tiny wait only joins keys typed faster than a request can answer.
      typing ? 100 : 0,
    );
  }

  return <form {...props} ref={form} onInput={search} onSubmit={() => clearTimeout(timer.current)} />;
}
