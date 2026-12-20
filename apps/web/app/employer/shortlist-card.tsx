import Link from 'next/link';
import type { ShortlistEntry } from '../../lib/company';
import { appStatusLabel, checkLabel, dateLabel } from '../../lib/labels';
import { getLangAndT } from '../../lib/i18n/server';

/** One shortlisted applicant: name, city, date, status and the requirements as the applicant stated them. */
export async function ShortlistCard({ a }: { a: ShortlistEntry }) {
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <li className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-start justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span
            className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-title-lg shrink-0"
            aria-hidden="true"
          >
            {a.candidate_display_name.trim().charAt(0)}
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              <Link className="hover:text-light-primary" href={`/employer/applications/${a.application_id}`}>
                {a.candidate_display_name}
              </Link>
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {a.city ?? t('مدينة غير محددة')} · قدّم {dateLabel(a.applied_at, loc)}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
          {t(appStatusLabel(a.status))}
        </span>
      </div>
      <ul className="flex flex-wrap gap-gutter-xs">
        {(a.checks ?? []).map((c) => (
          <li
            key={c.requirement}
            className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm"
          >
            {c.requirement}: {t(checkLabel(c.result))}
          </li>
        ))}
      </ul>
    </li>
  );
}
