import Link from 'next/link';
import { loadForPage } from '../../../lib/company';
import { dateLabel, numberLabel, type Loc } from '../../../lib/labels';
import { Unavailable } from '../../../lib/page-state';
import { EMPLOYEE_STATUS, listEmployees, type Employee } from '../../../lib/post-hire';
import { requireStaffToken } from '../../../lib/staff-session';
import { AddEmployeeForm } from './add-form';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الموظفين الجداد — وظفني') };
}

const HERE = '/employer/employees';
const TABS = ['onboarding', 'probation', 'confirmed'] as const;

function nextStep(e: Employee, loc: Loc): string {
  const { t } = loc;
  const review = /^review_due_(\d+)$/.exec(e.next_action ?? '')?.[1];
  if (review) {
    const due = e.next_action_due ? ` — ${dateLabel(e.next_action_due, loc)}` : '';
    return `${t('تقييم يوم {n}', { n: numberLabel(Number(review), loc) })}${due}`;
  }
  if (e.next_action === 'docs_missing') {
    return t('الاستلام: {done} من {total}', {
      done: numberLabel(e.onboarding_progress.done, loc),
      total: numberLabel(e.onboarding_progress.total, loc),
    });
  }
  return '—';
}

export default async function Employees({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireStaffToken(HERE);
  const { data, forbidden } = await loadForPage(listEmployees(token), HERE);
  const show = TABS.find((t) => t === sp.show);
  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0;
  const rows = data?.items.filter((e) => !show || e.status === show) ?? [];

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <p className="kicker">{t('من التعيين لأول 90 يوم')}</p>
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('الموظفين الجداد')}</h1>
      <p>{t('كل اللي اتعينوا من المنصة، من خطاب العرض لحد قرار التثبيت.')}</p>
      <p>
        <Link href="/employer/employees/template">{t('قالب الاستلام')}</Link>
      </p>
      {sp.added ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('أضفنا الموظف.')}
        </p>
      ) : null}
      {!data ? (
        <Unavailable here={HERE} forbidden={forbidden} what={t('الموظفين')} />
      ) : (
        <>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {TABS.map((tab, i) => (
              <div key={tab} className="tile" data-tone={['teal', 'plum', 'copper'][i % 3]} data-empty={data.counts[tab] ? undefined : ''}>
                <dt>{t(EMPLOYEE_STATUS[tab])}</dt>
                <dd className="tile-n">{numberLabel(data.counts[tab] ?? 0, loc)}</dd>
              </div>
            ))}
          </dl>
          <nav className="filters" aria-label={t('مرحلة الموظف')}>
            <Link href={HERE} aria-current={show ? undefined : 'page'}>
              {t('الكل ({n})', { n: numberLabel(total, loc) })}
            </Link>
            {TABS.map((tab) => (
              <Link key={tab} href={`${HERE}?show=${tab}`} aria-current={show === tab ? 'page' : undefined}>
                {t(EMPLOYEE_STATUS[tab])} ({numberLabel(data.counts[tab] ?? 0, loc)})
              </Link>
            ))}
          </nav>
          {rows.length === 0 ? (
            <section className="state" aria-live="polite">
              <p>{show ? t('مفيش حد في المرحلة دي.') : t('لسه مفيش موظفين. لما مرشح يقبل عرض هيظهر هنا.')}</p>
            </section>
          ) : (
            <ul className="panel rows people" aria-label={t('الموظفين')}>
              {rows.map((e) => (
                <li key={e.id}>
                  <span className="letter avatar round" aria-hidden="true">
                    {e.full_name.trim().charAt(0)}
                  </span>
                  <div>
                    <h2 className="font-title text-title-lg text-light-on-surface">
                      <Link dir="auto" href={`/employer/employees/${e.id}/${e.status === 'onboarding' ? 'onboarding' : 'probation'}`}>
                        {e.full_name}
                      </Link>
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {e.job_title}
                      {e.source === 'external' ? ` · ${t('من بره المنصة')}` : ''}
                    </p>
                  </div>
                  <span className={`pill ${e.status === 'confirmed' ? 'on' : 'off'}`}>{t(EMPLOYEE_STATUS[e.status])}</span>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {e.probation_day ? t('يوم {n} من التجربة', { n: numberLabel(e.probation_day, loc) }) : dateLabel(e.start_date, loc)}
                  </p>
                  <p>{nextStep(e, loc)}</p>
                </li>
              ))}
            </ul>
          )}
          <details className="panel">
            <summary className="add-summary">{t('+ أضف موظف من بره المنصة')}</summary>
            <AddEmployeeForm />
          </details>
        </>
      )}
    </main>
  );
}
