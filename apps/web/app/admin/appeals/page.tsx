import { OwnText } from '../../own-text';
import { getAppeals } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { adminMe, can } from '../../../lib/admin-me';
import { appealKindLabel, dateLabel } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { resolveAppealAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الاعتراضات — وظفني'), robots: { index: false, follow: false } };
}

export default async function Appeals({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const all = await loadForAdmin('/admin/appeals', getAppeals);
  const decides = can(await adminMe(), 'appeals.manage');
  const open = all?.filter((a) => a.status === 'submitted' || a.status === 'in_review') ?? [];
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('الاعتراضات')}</h1>
      <Outcome sp={sp} done={t('الرد اتسجل.')} />
      {!all ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الاعتراضات دلوقتي. جرب تاني.')}
        </p>
      ) : open.length === 0 ? (
        <p className="rounded-lg border border-light-outline-variant p-gutter-lg text-light-on-surface-variant">
          {t('مفيش اعتراضات مفتوحة.')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md">
          {open.map((a) => (
            <li
              key={a.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <h2 className="font-title text-title-lg text-light-on-surface">{t(appealKindLabel(a.kind))}</h2>
              <p>
                {a.overdue ? `${t('متأخر')} — ` : ''}
                {t('آخر ميعاد للرد {date}', { date: dateLabel(a.due_at, loc) ?? '' })}
              </p>
              <OwnText text={a.body} />
              {decides ? (
                <form action={resolveAppealAction} className="form">
                  <input type="hidden" name="id" value={a.id} />
                  <label htmlFor={`n-${a.id}`}>{t('الرد اللي هيتسجل')}</label>
                  <textarea id={`n-${a.id}`} name="note" rows={3} required minLength={10} maxLength={2000} />
                  <button className="button" type="submit" name="decision" value="accepted">
                    {t('اقبل الاعتراض')}
                  </button>
                  <button className="button secondary" type="submit" name="decision" value="rejected">
                    {t('ارفضه')}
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
