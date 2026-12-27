'use client';

import { useEffect, useRef, useState } from 'react';

/** The company logo of a listed job; the company's first letter when the job has none or the picture does not load. */
export function CompanyLogo({ jobId, src, name, hasLogo }: { jobId?: string; src?: string; name: string; hasLogo?: boolean }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // It may have failed before the page's script was ready to hear about it.
    if (img.current?.complete && img.current.naturalWidth === 0) setFailed(true);
  }, []);
  if (hasLogo === false || failed) {
    return (
      <span
        className="letter w-12 h-12 rounded-md bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-lg shrink-0"
        aria-hidden="true"
      >
        {name.trim().charAt(0)}
      </span>
    );
  }
  return (
    <img
      ref={img}
      src={src ?? `/logo/${jobId}`}
      alt=""
      width={48}
      height={48}
      className="w-12 h-12 rounded-md object-cover bg-white shrink-0"
      onError={() => setFailed(true)}
    />
  );
}
