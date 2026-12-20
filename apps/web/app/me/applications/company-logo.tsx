'use client';

import { useState } from 'react';

/** The company logo of a listed job; the company's first letter when the job has none or the picture does not load. */
export function CompanyLogo({ jobId, name, hasLogo }: { jobId: string; name: string; hasLogo?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (hasLogo === false || failed) {
    return (
      <span
        className="w-12 h-12 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-lg shrink-0"
        aria-hidden="true"
      >
        {name.trim().charAt(0)}
      </span>
    );
  }
  return (
    <img
      src={`/logo/${jobId}`}
      alt=""
      width={48}
      height={48}
      className="w-12 h-12 rounded-md object-cover bg-white shrink-0"
      onError={() => setFailed(true)}
    />
  );
}
