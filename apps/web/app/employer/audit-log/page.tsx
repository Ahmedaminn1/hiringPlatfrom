import Link from 'next/link';
import { auditActionLabel, auditActorLabel } from '../../../lib/audit-labels';
import { getAuditLog, loadForPage } from '../../../lib/company';
import { dateTimeLabel } from '../../../lib/labels';
import { Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('سجل المراجعة — وظفني') };
}

export default async function AuditLog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const cursor = typeof sp.cursor === 'string' ? sp.cursor : undefined;
  const here = '/employer/audit-log';
  const token = await requireStaffToken(here);
  const { data: rows, forbidden } = await loadForPage(getAuditLog(token, cursor), here);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('سجل المراجعة')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {t('كل فتح لبيانات مرشح وكل نقل وتعديل بيتسجل هنا باسم اللي عمله.')}
      </p>
      {!rows ? (
        <Unavailable here={here} forbidden={forbidden} what={t('السجل')} />
      ) : rows.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{cursor ? t('مفيش سجلات أقدم.') : t('لسه مفيش سجلات.')}</p>
        </section>
      ) : (
        <>
          <ol className="timeline" aria-label={t('السجل')}>
            {rows.map((r) => (
              <li key={r.id} data-kind={r.action.split('.')[0]}>
                {dateTimeLabel(r.at, loc)} — {auditActorLabel(r)} — {t(auditActionLabel(r.action))}
                {r.reason ? ` — ${r.reason}` : ''}
              </li>
            ))}
          </ol>
          <Link className="button secondary" href={`${here}?cursor=${encodeURIComponent(rows[rows.length - 1]?.id ?? '')}`}>
            {t('اعرض الأقدم')}
          </Link>
        </>
      )}
    </main>
  );
}
