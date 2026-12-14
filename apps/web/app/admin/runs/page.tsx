import { getJobRuns } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { dateTimeLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('المهام المجدولة — وظفني'), robots: { index: false, follow: false } };
}

export default async function Runs() {
  const loc = await getLangAndT();
  const { t } = loc;
  const runs = await loadForAdmin('/admin/runs', getJobRuns);
  return (
    <main>
      <h1>{t('المهام المجدولة')}</h1>
      {!runs ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل المهام دلوقتي. جرّب تاني.')}
        </p>
      ) : runs.length === 0 ? (
        <p className="hint">{t('لسه مفيش مهام اشتغلت.')}</p>
      ) : (
        <ul className="plain">
          {runs.map((r) => (
            <li key={r.id} className="job">
              <p dir="ltr">{r.task}</p>
              <p className="hint">
                {r.ok === true ? t('نجحت') : r.ok === false ? t('فشلت') : t('لسه شغالة')} — {dateTimeLabel(r.started_at, loc)}
              </p>
              {r.error ? <p className="error">{r.error}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
