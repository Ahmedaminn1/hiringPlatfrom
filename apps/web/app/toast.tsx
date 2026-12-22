'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLoc } from '../lib/i18n/client';

export interface ToastView {
  key: number;
  message: string;
  items?: string[];
  action?: { label: string; href: string };
}

/** A notice that stays until it is closed: used when something stops the person from going on, and says why and what to press. */
/** `inline` puts it in the page, where the page has nothing else to say, and it cannot be closed. */
export function Toast({ toast, inline }: { toast?: ToastView; inline?: boolean }) {
  const { t } = useLoc();
  const [closed, setClosed] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  // It slides out before it goes, so closing it does not look like a glitch.
  useEffect(() => {
    if (!leaving || !toast) return;
    const id = setTimeout(() => {
      setClosed(toast.key);
      setLeaving(false);
    }, 220);
    return () => clearTimeout(id);
  }, [leaving, toast]);
  if (!toast || closed === toast.key) return null;
  return (
    <div className={`toast${inline ? ' toast-inline' : ''}${leaving ? ' toast-leaving' : ''}`} role="alert">
      <div className="toast-body">
        <p className="toast-message">{toast.message}</p>
        {toast.items && toast.items.length > 0 ? (
          <ul>
            {toast.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : null}
        {toast.action ? (
          <Link className="button" href={toast.action.href}>
            {toast.action.label}
          </Link>
        ) : null}
      </div>
      {inline ? null : (
        <button type="button" className="toast-close" onClick={() => setLeaving(true)} aria-label={t('اقفل')}>
          ×
        </button>
      )}
    </div>
  );
}
