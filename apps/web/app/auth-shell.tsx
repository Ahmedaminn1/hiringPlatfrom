import type { ReactNode } from 'react';

/** The centred card the sign-in style pages share: title, one line under it, then the card with the form or the message. */
export function AuthShell({ title, lead, children, below }: { title: string; lead?: string; children: ReactNode; below?: ReactNode }) {
  return (
    <main className="stitch">
      <div className="flex flex-col items-center px-4 py-12">
        <div className="w-full max-w-md flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">{title}</h1>
            {lead ? <p className="font-body text-body-md text-light-on-surface-variant">{lead}</p> : null}
          </div>
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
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
