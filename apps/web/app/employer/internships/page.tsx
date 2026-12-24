import Link from 'next/link';
import { loadForPage } from '../../../lib/company';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { INTERNSHIP_STATUS, listInternships } from '../../../lib/internships';
import { Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('التدريب المدفوع — وظفني') };
}

const HERE = '/employer/internships';

export default async function Internships({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const { data, forbidden } = await loadForPage(listInternships(await requireStaffToken(HERE)), HERE);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <div className="page-head area-band">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('التدريب المدفوع')}</h1>
        <Link className="button" href={`${HERE}/new`}>
          {t('+ تدريب جديد')}
        </Link>
      </div>
      <p>
        <Link href={`${HERE}/tracker`}>{t('متابعة المتدربين')}</Link>
      </p>
      {sp.published ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('نشرنا التدريب.')}
        </p>
      ) : null}
      {sp.saved ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('حفظنا التدريب كمسودة.')}
        </p>
      ) : null}
      {!data ? (
        <Unavailable here={HERE} forbidden={forbidden} what={t('التدريبات')} />
      ) : data.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{t('لسه معندكوش تدريبات.')}</p>
        </section>
      ) : (
        <ul className="panel rows" aria-label={t('التدريبات')}>
          {data.map((i) => (
            <li key={i.id} className="row-head">
              <div>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  <Link dir="auto" className="tap" href={`${HERE}/${i.id}`}>
                    {i.title}
                  </Link>
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t('يبدأ {date}', { date: dateLabel(i.starts_on, loc) ?? '' })} · {t('{n} أسابيع', { n: numberLabel(i.weeks, loc) })} ·{' '}
                  {t('{n} أماكن', { n: numberLabel(i.seats, loc) })} · {t('{n} جنيه في الشهر', { n: numberLabel(i.stipend_monthly, loc) })}
                </p>
              </div>
              <span className={`pill ${i.status === 'published' ? 'on' : 'off'}`}>{t(INTERNSHIP_STATUS[i.status])}</span>
              {i.status === 'draft' ? (
                <Link className="button secondary" href={`${HERE}/${i.id}/edit`}>
                  {t('عدل')}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
