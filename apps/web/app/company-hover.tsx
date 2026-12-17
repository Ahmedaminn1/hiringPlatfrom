'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../lib/i18n/client';

interface Card {
  name: string;
  industry: string | null;
  verified: boolean;
  typical_response_days: number | null;
  open_jobs: number;
  has_logo: boolean;
  jobs: Array<{ slug: string; title: string; city: string }>;
}

/**
 * Wraps a company's name or logo. Pointing at it (or focusing it with the keyboard, or tapping it) opens a small card with the company,
 * its details and the jobs it has open. The data is loaded once, on first use.
 */
export function CompanyHover({ jobId, slug, name, children }: { jobId: string; slug: string; name: string; children: ReactNode }) {
  const t = useT();
  const wrap = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [card, setCard] = useState<Card | 'failed' | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const place = useCallback(() => {
    const el = (wrap.current?.firstElementChild as HTMLElement | null) ?? wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const width = Math.min(320, window.innerWidth - 16);
    const left = Math.min(Math.max(8, r.left + r.width / 2 - width / 2), window.innerWidth - width - 8);
    const below = r.bottom + 8;
    const top = below + 300 > window.innerHeight && r.top > 320 ? Math.max(8, r.top - 308) : below;
    setPos({ top, left });
  }, []);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      place();
      setOpen(true);
    }, 200);
  }, [place]);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 150);
  }, []);

  useEffect(() => {
    if (!open || card) return;
    let live = true;
    fetch(`/company-card/${jobId}`)
      .then((res) => (res.ok ? (res.json() as Promise<Card>) : Promise.reject(new Error('status'))))
      .then((c) => live && setCard(c))
      .catch(() => live && setCard('failed'));
    return () => {
      live = false;
    };
  }, [open, card, jobId]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      setOpen(false);
    };
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', close);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <span ref={wrap} className="company-hover" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      <Link className="company-link" href={`/jobs/${encodeURIComponent(slug)}/company`} aria-label={name}>
        {children}
      </Link>
      {open && pos
        ? createPortal(
            <span
              className="company-card"
              onMouseEnter={show}
              onMouseLeave={hide}
              role="group"
              aria-label={t('بيانات الشركة')}
              style={{ top: pos.top, left: pos.left }}
            >
              {card === null ? (
                <span className="hint">{t('بنحمّل بيانات الشركة…')}</span>
              ) : card === 'failed' ? (
                <span className="hint">{t('مقدرناش نحمّل بيانات الشركة دلوقتي.')}</span>
              ) : (
                <>
                  <strong className="company-card-name">{card.name}</strong>
                  <span className="company-card-meta">
                    {[
                      card.industry,
                      card.verified ? t('شركة موثّقة') : null,
                      card.typical_response_days != null
                        ? t('بترد غالبًا خلال {n} يوم', { n: String(Math.max(1, Math.round(card.typical_response_days))) })
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className="company-card-count">{t('الوظايف المفتوحة ({n})', { n: String(card.open_jobs) })}</span>
                  <ul className="company-card-jobs">
                    {card.jobs.map((j) => (
                      <li key={j.slug}>
                        <Link href={`/jobs/${encodeURIComponent(j.slug)}`}>{j.title}</Link>
                        <small>{j.city}</small>
                      </li>
                    ))}
                  </ul>
                  <Link className="company-card-more" href={`/jobs/${encodeURIComponent(slug)}/company`}>
                    {t('صفحة الشركة كاملة ←')}
                  </Link>
                </>
              )}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}
