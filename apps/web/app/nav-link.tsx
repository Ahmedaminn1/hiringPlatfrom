'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** A menu link that says which page is open. `exact` for a section's home, which would otherwise match every page under it. */
export function NavLink({ href, exact, stitch, children }: { href: string; exact?: boolean; stitch?: boolean; children: ReactNode }) {
  const path = usePathname();
  const here = path === href || (!exact && path.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={here ? 'page' : undefined}
      className={
        !stitch
          ? undefined
          : here
            ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary py-2.5 min-h-[44px] min-w-[44px] justify-center inline-flex items-center whitespace-nowrap'
            : 'font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change py-2.5 min-h-[44px] min-w-[44px] justify-center inline-flex items-center whitespace-nowrap'
      }
    >
      {children}
    </Link>
  );
}
