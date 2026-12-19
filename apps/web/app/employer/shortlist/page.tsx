import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { getShortlist, listCompanyJobs, unwrapForCompanyPage, type CompanyJob, type ShortlistEntry } from '../../../lib/company';
import { jobStatusLabel, numberLabel } from '../../../lib/labels';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';
import { ShortlistCard } from '../shortlist-card';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('القايمة المختصرة — وظفني') };
}

const HERE = '/employer/shortlist';
/** The jobs that have someone shortlisted, newest first; the page stays light by showing the first ones. */
const MAX_JOBS = 8;

export default async function CompanyShortlist() {
  const loc = await getLangAndT();
  const { t } = loc;
  const token = await requireStaffToken(HERE);
  let jobs: CompanyJob[] | null = null;
  try {
    jobs = unwrapForCompanyPage(await listCompanyJobs(token, undefined), HERE);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  const withList = (jobs ?? []).filter((j) => (j.counts?.shortlisted ?? 0) > 0).slice(0, MAX_JOBS);
  const lists = await Promise.all(
    withList.map(async (j) => {
      try {
        return [j, unwrapForCompanyPage(await getShortlist(j.id, token), HERE) as ShortlistEntry[]] as const;
      } catch (e) {
        if (!(e instanceof ApiError)) throw e;
        return [j, null] as const;
      }
    }),
  );
  const total = (jobs ?? []).reduce((n, j) => n + (j.counts?.shortlisted ?? 0), 0);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('القايمة المختصرة')}</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('المرشحين اللي ضمّيتهم لكل وظيفة، مجمّعين في مكان واحد.')}
          </p>
        </div>
        {jobs && total > 0 ? (
          <span className="px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md self-start tabular-nums">
            {t('{n} مرشح في القوايم', { n: numberLabel(total, loc) })}
          </span>
        ) : null}
      </header>
      {!jobs ? (
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md items-start"
          role="alert"
        >
          <p>{t('مقدرناش نحمّل القايمة دلوقتي. جرّب تاني.')}</p>
          <Link className="button" href={HERE}>
            {t('حاول تاني')}
          </Link>
        </section>
      ) : lists.length === 0 ? (
        <section
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg"
          aria-live="polite"
        >
          <p className="text-light-on-surface-variant">{t('لسه مفيش حد في القايمة المختصرة. ضمّ مرشحين من صفحة الوظيفة.')}</p>
          <Link
            className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
            href="/employer"
          >
            {t('روح لوظايف الشركة')}
          </Link>
        </section>
      ) : (
        lists.map(([j, list]) => (
          <section key={j.id} className="flex flex-col gap-gutter-md" aria-labelledby={`sl-${j.id}`}>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2
                id={`sl-${j.id}`}
                className="font-headline text-headline-md text-light-on-surface flex flex-wrap items-center gap-gutter-sm"
              >
                {j.title}
                <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm">
                  {t(jobStatusLabel(j.status))}
                </span>
              </h2>
              <Link
                className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
                href={`/employer/jobs/${j.id}/shortlist`}
              >
                {t('افتح قايمة الوظيفة')}
              </Link>
            </div>
            {!list ? (
              <p className="error" role="alert">
                {t('مقدرناش نحمّل القايمة دلوقتي. جرّب تاني.')}
              </p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md" aria-label={j.title}>
                {list.map((a) => (
                  <ShortlistCard key={a.application_id} a={a} />
                ))}
              </ul>
            )}
          </section>
        ))
      )}
    </main>
  );
}
