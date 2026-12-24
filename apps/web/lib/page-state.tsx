import Link from 'next/link';
import type { ReactNode } from 'react';
import { EMPLOYER_PROBLEMS } from './employer-problems';
import { getT } from './i18n/server';

type Params = Record<string, string | string[] | undefined>;

/** The "done" notice and the "problem" alert a company page shows after a form action sent the person back with ?done= or ?problem=. */
export async function Flash({ sp, done }: { sp: Params; done: Record<string, string> }) {
  const t = await getT();
  const d = typeof sp.done === 'string' ? done[sp.done] : undefined;
  const p = typeof sp.problem === 'string' ? (EMPLOYER_PROBLEMS[sp.problem] ?? EMPLOYER_PROBLEMS.failed) : undefined;
  return (
    <>
      {d ? (
        <p className="notice" role="status">
          {d}
        </p>
      ) : null}
      {p ? (
        <p className="error" role="alert">
          {t(p)}
        </p>
      ) : null}
    </>
  );
}

/** The two states every company page has besides its data: the API could not be reached, and "this page is for the owner". */
export async function Unavailable({ here, forbidden, what }: { here: string; forbidden: boolean; what: string }): Promise<ReactNode> {
  const t = await getT();
  return forbidden ? (
    <section className="state" role="alert">
      <p>{t('{what} متاح لصاحب الشركة بس.', { what })}</p>
    </section>
  ) : (
    <section className="state" role="alert">
      <p>{t('مقدرناش نحمل {what} دلوقتي. جرب تاني.', { what })}</p>
      <Link className="button" href={here}>
        {t('حاول تاني')}
      </Link>
    </section>
  );
}

/** A screen whose service is specified but not built yet: the API answers 404 for it. */
export async function NotReady({ what }: { what: string }): Promise<ReactNode> {
  const t = await getT();
  return (
    <section className="state" role="status">
      <p>{t('{what} لسه مش متاحة. هتشتغل أول ما الخدمة تتفعل.', { what })}</p>
    </section>
  );
}
