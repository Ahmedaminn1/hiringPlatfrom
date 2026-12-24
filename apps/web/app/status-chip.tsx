import type { ReactNode } from 'react';

type Tone = 'good' | 'warn' | 'bad' | 'new' | 'neutral';

export function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`adm-chip adm-chip-${tone}`}>{children}</span>;
}

export const verificationTone = (v: string): Tone =>
  v === 'verified' ? 'good' : v === 'rejected' ? 'bad' : v === 'pending' || v === 'needs_correction' ? 'warn' : 'neutral';

export const jobTone = (s: string): Tone =>
  s === 'published' ? 'good' : s === 'hidden' ? 'bad' : s === 'paused' || s === 'pending_review' ? 'warn' : 'neutral';

export const applicationTone = (s: string): Tone =>
  ['shortlisted', 'interview_scheduled', 'interviewed', 'offer', 'hired'].includes(s)
    ? 'good'
    : ['rejected', 'offer_declined'].includes(s)
      ? 'bad'
      : s === 'submitted'
        ? 'new'
        : s === 'under_review'
          ? 'warn'
          : 'neutral';
