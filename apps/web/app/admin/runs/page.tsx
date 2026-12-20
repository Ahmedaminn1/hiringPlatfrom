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
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('المهام المجدولة')}</h1>
      {!runs ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل المهام دلوقتي. جرّب تاني.')}
        </p>
      ) : runs.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">{t('لسه مفيش مهام اشتغلت.')}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md">
          {runs.map((r) => (
            <li
              key={r.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <p dir="ltr">{r.task}</p>
              <p className="font-body text-body-md text-light-on-surface-variant">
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
