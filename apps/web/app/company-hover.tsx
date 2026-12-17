import Link from 'next/link';
import type { ReactNode } from 'react';

/** Wraps a company's logo or name: it opens the company's own page (details and open jobs). */
export function CompanyHover({ slug, name, children }: { jobId?: string; slug: string; name: string; children: ReactNode }) {
  return (
    <span className="company-hover">
      <Link className="company-link" href={`/jobs/${encodeURIComponent(slug)}/company`} aria-label={name}>
        {children}
      </Link>
    </span>
  );
}
