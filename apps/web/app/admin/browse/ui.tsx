import type { ReactNode } from 'react';

type Tone = 'good' | 'warn' | 'bad' | 'neutral';

export function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`adm-chip adm-chip-${tone}`}>{children}</span>;
}

export const verificationTone = (v: string): Tone =>
  v === 'verified' ? 'good' : v === 'rejected' ? 'bad' : v === 'pending' || v === 'needs_correction' ? 'warn' : 'neutral';

export const jobTone = (s: string): Tone =>
  s === 'published' ? 'good' : s === 'hidden' ? 'bad' : s === 'paused' || s === 'pending_review' ? 'warn' : 'neutral';

export const applicationTone = (s: string): Tone =>
  ['shortlisted', 'interview_scheduled', 'offer', 'hired'].includes(s)
    ? 'good'
    : ['rejected', 'offer_declined'].includes(s)
      ? 'bad'
      : 'neutral';

/** A row of figures under a page title: the number large, its name small. */
export function Figures({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="adm-figures">
      {items.map((i) => (
        <div key={i.label}>
          <dd>{i.value}</dd>
          <dt>{i.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** A figure in a list row: alone in its column on a wide screen, with its name beside it on a phone. */
export function Figure({ label, value }: { label: string; value: string }) {
  return (
    <span className="adm-num">
      <span className="adm-label">{label}: </span>
      {value}
    </span>
  );
}

export const ROW = 'adm-row';
export const HEAD = 'adm-th';
