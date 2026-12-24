import Link from 'next/link';
import { loadForPage } from '../../../lib/company';
import { appStatusLabel, dateLabel, numberLabel } from '../../../lib/labels';
import { Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getPool } from '../../../lib/talent';
import { EmployeeFlash } from '../employees/flash';
import { removeEntryAction, saveEntryAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بنك المواهب — وظفني') };
}

const HERE = '/employer/talent-pool';

export default async function TalentPool({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 100) : '';
  const folder = typeof sp.folder === 'string' ? sp.folder.slice(0, 60) : '';
  const { data, forbidden } = await loadForPage(getPool(await requireStaffToken(HERE), { q, folder }), HERE);

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('بنك المواهب')}</h1>
      <p>{t('مرشحين وافقوا يتحفظوا في بنك شركتك، ومش متشاركين مع أي شركة تانية. اللي بياناته أقدم من 6 شهور بيتعلم «محتاج تحديث».')}</p>
      <EmployeeFlash sp={sp} done={t('اتسجل.')} />
      {!data ? (
        <Unavailable here={HERE} forbidden={forbidden} what={t('بنك المواهب')} />
      ) : (
        <>
          <form action={HERE} method="get" className="search panel" role="search">
            <label htmlFor="q">{t('دور بالاسم أو الوظيفة أو المدينة')}</label>
            <div className="search-row">
              <input id="q" name="q" type="search" defaultValue={q} maxLength={100} autoComplete="off" />
              {folder ? <input type="hidden" name="folder" value={folder} /> : null}
              <button type="submit" className="button">
                {t('بحث')}
              </button>
            </div>
          </form>
          {data.folders.length ? (
            <nav className="filters" aria-label={t('الفولدرات')}>
              <Link href={HERE} aria-current={folder ? undefined : 'page'}>
                {t('الكل')}
              </Link>
              {data.folders.map((f) => (
                <Link
                  key={f.name}
                  href={`${HERE}?folder=${encodeURIComponent(f.name)}`}
                  aria-current={folder === f.name ? 'page' : undefined}
                >
                  {f.name} ({numberLabel(f.count, loc)})
                </Link>
              ))}
            </nav>
          ) : null}
          {data.items.length === 0 ? (
            <section className="state" aria-live="polite">
              <p>{q || folder ? t('مفيش حد بالبحث ده.') : t('البنك فاضي. لما متقدم يوافق، احفظه من ملفه.')}</p>
            </section>
          ) : (
            <ul className="panel rows pool" aria-label={t('بنك المواهب')}>
              {data.items.map((e) => (
                <li key={e.id}>
                  <div className="pool-who">
                    <span className="letter avatar round" aria-hidden="true">
                      {e.candidate_name.trim().charAt(0)}
                    </span>
                    <div>
                      <h2 dir="auto" className="font-title text-title-lg text-light-on-surface">
                        {e.candidate_name}
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">{e.city ?? t('مدينة غير محددة')}</p>
                    </div>
                    {e.needs_update ? <span className="pill off">{t('محتاج تحديث')}</span> : null}
                  </div>
                  <p>
                    {e.last_job ? t('آخر وظيفة قدم عليها: {job}', { job: e.last_job }) : '—'}
                    {e.last_status ? ` · ${t(appStatusLabel(e.last_status))}` : ''}
                    {e.last_applied_at ? ` · ${dateLabel(e.last_applied_at, loc)}` : ''}
                  </p>
                  <form action={saveEntryAction} className="pool-edit">
                    <input type="hidden" name="id" value={e.id} />
                    <label htmlFor={`r-${e.id}`}>{t('تقييم الفريق')}</label>
                    <select id={`r-${e.id}`} name="rating" defaultValue={e.rating ? String(e.rating) : ''}>
                      <option value="">—</option>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {'★'.repeat(n)}
                        </option>
                      ))}
                    </select>
                    <label htmlFor={`f-${e.id}`}>{t('الفولدر')}</label>
                    <input id={`f-${e.id}`} name="folder" type="text" maxLength={60} defaultValue={e.folder ?? ''} />
                    <button className="button secondary" type="submit">
                      {t('احفظ')}
                    </button>
                  </form>
                  <details className="withdraw">
                    <summary>{t('شيله من البنك')}</summary>
                    <form action={removeEntryAction}>
                      <input type="hidden" name="id" value={e.id} />
                      <button className="button secondary danger" type="submit">
                        {t('أيوه، شيله')}
                      </button>
                    </form>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
