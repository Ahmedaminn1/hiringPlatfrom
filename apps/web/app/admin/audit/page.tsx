import Link from 'next/link';
import { getAdminAudit } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { auditActionLabel, auditActorLabel } from '../../../lib/audit-labels';
import { dateTimeLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('سجل العمليات — وظفني'), robots: { index: false, follow: false } };
}

export default async function Audit({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const cursor = typeof sp.cursor === 'string' && /^\d{1,18}$/.test(sp.cursor) ? sp.cursor : undefined;
  const rows = await loadForAdmin('/admin/audit', (t) => getAdminAudit(t, cursor));
  const last = rows?.at(-1);
  return (
    <main>
      <h1>{t('سجل العمليات')}</h1>
      {!rows ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل السجل دلوقتي. جرّب تاني.')}
        </p>
      ) : rows.length === 0 ? (
        <p className="hint">{t('مفيش عمليات.')}</p>
      ) : (
        <ul className="plain">
          {rows.map((r) => (
            <li key={r.id} className="job">
              <p>{t(auditActionLabel(r.action))}</p>
              <p className="hint">
                {r.actor_kind === 'admin' ? r.actor_name : auditActorLabel(r)} — {dateTimeLabel(r.at, loc)}
              </p>
              {r.reason ? <p>{r.reason}</p> : null}
            </li>
          ))}
        </ul>
      )}
      {/* The API returns 50 a page. */}
      {last && rows?.length === 50 ? (
        <p>
          <Link href={`/admin/audit?cursor=${last.id}`}>{t('الأقدم')}</Link>
        </p>
      ) : null}
    </main>
  );
}
