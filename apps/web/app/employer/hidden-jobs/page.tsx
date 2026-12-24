import Link from 'next/link';
import { listHideEvents, loadForPage } from '../../../lib/company';
import { dateLabel, hideDecisionLabel, numberLabel } from '../../../lib/labels';
import { Flash, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { respondToHideAction } from '../account-actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('وظايف مخفية — وظفني') };
}

export default async function HiddenJobs({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/hidden-jobs';
  const token = await requireStaffToken(here);
  const { data: events, forbidden } = await loadForPage(listHideEvents(token), here);
  const sp = await searchParams;
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('وظايف اتخفت للمراجعة')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {t('الوظيفة بتتخفى لما توصل بلاغات. مش بنقولك مين بلغ، بس عددهم. عندك 3 أيام عمل (الجمعة والسبت إجازة) عشان ترد.')}
      </p>
      <Flash sp={sp} done={{ responded: t('بعتنا ردك للإدارة.') }} />
      {!events ? (
        <Unavailable here={here} forbidden={forbidden} what={t('الوظايف المخفية')} />
      ) : events.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{t('مفيش وظايف مخفية.')}</p>
        </section>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md" aria-label={t('الوظايف المخفية')}>
          {events.map((e) => (
            <li
              key={e.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <h2 className="font-title text-title-lg text-light-on-surface">
                <Link href={`/employer/jobs/${e.job_id}`}>{t('وظيفة مخفية')}</Link>
              </h2>
              <p className="status">{t(hideDecisionLabel(e.decision))}</p>
              <p className="facts">
                {t('عدد البلاغات: {n}', { n: numberLabel(e.report_count, loc) })} ·{' '}
                {t('آخر ميعاد للرد: {date}', { date: dateLabel(e.response_due_at, loc) ?? '' })}
              </p>
              {e.company_response ? (
                <p>{t('ردك: {text}', { text: e.company_response })}</p>
              ) : !e.decision ? (
                <form action={respondToHideAction} className="form">
                  <input type="hidden" name="id" value={e.id} />
                  <label htmlFor={`r-${e.id}`}>{t('ردك على البلاغات')}</label>
                  <textarea id={`r-${e.id}`} name="response" rows={3} />
                  <button className="button" type="submit">
                    {t('ابعت الرد')}
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
