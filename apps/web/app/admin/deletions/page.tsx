import { getDeletions } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { dateLabel } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { executeDeletionAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('طلبات مسح البيانات — وظفني'), robots: { index: false, follow: false } };
}

export default async function Deletions({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const all = await loadForAdmin('/admin/deletions', getDeletions);
  const open = all?.filter((d) => d.status === 'open' || d.status === 'in_progress') ?? [];
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('طلبات مسح البيانات')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {t('التنفيذ بيمسح بيانات المرشح وبيسحب طلباته المفتوحة، ومينفعش يترجع. لمشرف أول بس.')}
      </p>
      <Outcome sp={sp} done={t('البيانات اتمسحت.')} />
      {!all ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل الطلبات دلوقتي. جرّب تاني.')}
        </p>
      ) : open.length === 0 ? (
        <p className="rounded-lg border border-light-outline-variant p-gutter-lg text-light-on-surface-variant">
          {t('مفيش طلبات مستنية.')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md">
          {open.map((d) => (
            <li
              key={d.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <h2 className="font-title text-title-lg text-light-on-surface">
                {t('مرشح')} <span dir="ltr">{d.candidate_id.slice(0, 8)}</span>
              </h2>
              <p>
                {d.overdue ? `${t('متأخر')} — ` : ''}
                {t('آخر ميعاد {date}', { date: dateLabel(d.due_at, loc) ?? '' })}
              </p>
              <form action={executeDeletionAction} className="form">
                <input type="hidden" name="id" value={d.id} />
                <label className="choice">
                  <input type="checkbox" name="confirm" required /> {t('متأكد إني عايز أمسح البيانات نهائيًا')}
                </label>
                <button className="button secondary" type="submit">
                  {t('امسح البيانات')}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
