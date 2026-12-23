import Link from 'next/link';
import type { ReactNode } from 'react';

/** The centred card the sign-in style pages share: title, one line under it, then the card with the form or the message. */
export interface AuthTab {
  label: string;
  href: string;
  active?: boolean;
}

export function AuthShell({
  title,
  lead,
  children,
  below,
  tabs,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
  below?: ReactNode;
  /** The account-type switch shown on top of the card, the same on the job seeker and the company sign-in. */
  tabs?: { label: string; items: AuthTab[] };
}) {
  return (
    <main className="stitch">
      <div className="pro-auth flex flex-col items-center px-4 py-12">
        <div className="relative w-full max-w-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">{title}</h1>
            {lead ? <p className="font-body text-body-md text-light-on-surface-variant">{lead}</p> : null}
          </div>
          <section
            className={`rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md${tabs ? ' shadow-md' : ''}`}
          >
            {tabs ? (
              <nav aria-label={tabs.label} className="grid grid-cols-2 gap-gutter-xs p-1 rounded-md bg-light-surface-container-low">
                {tabs.items.map((x) =>
                  x.active ? (
                    <span
                      key={x.href}
                      aria-current="page"
                      className="min-h-[44px] inline-flex items-center justify-center py-2 text-center rounded-sm bg-light-surface-container-lowest text-light-primary font-label text-label-lg shadow-sm"
                    >
                      {x.label}
                    </span>
                  ) : (
                    <Link
                      key={x.href}
                      href={x.href}
                      className="min-h-[44px] inline-flex items-center justify-center py-2 text-center rounded-sm text-light-on-surface-variant font-label text-label-lg hover:text-light-primary"
                    >
                      {x.label}
                    </Link>
                  ),
                )}
              </nav>
            ) : null}
            {children}
          </section>
          {below ? (
            <div className="flex flex-col items-center gap-gutter-xs text-center font-body text-body-md text-light-on-surface-variant">
              {below}
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}

export const authLink = 'inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline';
