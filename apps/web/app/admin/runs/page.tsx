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
        <ul className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest divide-y divide-light-outline-variant overflow-hidden">
          {runs.map((r) => (
            <li key={r.id} className="p-gutter-md flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <p dir="ltr" className="font-label text-label-lg text-light-on-surface">
                  {r.task}
                </p>
                <span
                  className={`px-3 py-1 rounded-full font-label text-label-sm ${r.ok === false ? 'bg-light-error-container text-light-on-error-container' : 'bg-light-secondary-container text-light-on-secondary-container'}`}
                >
                  {r.ok === true ? t('نجحت') : r.ok === false ? t('فشلت') : t('لسه شغالة')}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">{dateTimeLabel(r.started_at, loc)}</p>
              {r.error ? <p className="error">{r.error}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
