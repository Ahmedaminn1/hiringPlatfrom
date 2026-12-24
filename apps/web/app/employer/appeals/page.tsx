import { OwnText } from '../../own-text';
import { listAppeals, loadForPage } from '../../../lib/company';
import { appealStatusLabel, dateLabel } from '../../../lib/labels';
import { Flash, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { resolveAppealAction } from '../account-actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الاعتراضات — وظفني') };
}

export default async function Appeals({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const here = '/employer/appeals';
  const token = await requireStaffToken(here);
  const { data: list, forbidden } = await loadForPage(listAppeals(token), here);
  const sp = await searchParams;
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('اعتراضات المرشحين')}</h1>
      <Flash sp={sp} done={{ resolved: t('سجلنا ردك على الاعتراض.') }} />
      {!list ? (
        <Unavailable here={here} forbidden={forbidden} what={t('الاعتراضات')} />
      ) : list.length === 0 ? (
        <section className="state" aria-live="polite">
          <p>{t('مفيش اعتراضات.')}</p>
        </section>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md" aria-label={t('الاعتراضات')}>
          {list.map((a) => (
            <li
              key={a.id}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <p className="status">
                {t(appealStatusLabel(a.status))}
                {a.overdue ? ` — ${t('عدى ميعاد الرد')}` : ''}
              </p>
              <OwnText text={a.body} />
              <p className="facts">{t('الرد المطلوب قبل {date}', { date: dateLabel(a.due_at, loc) ?? '' })}</p>
              {a.resolution_note ? <p>{t('ردنا: {text}', { text: a.resolution_note })}</p> : null}
              {['submitted', 'in_review'].includes(a.status) ? (
                <form action={resolveAppealAction} className="form">
                  <input type="hidden" name="id" value={a.id} />
                  <label htmlFor={`d-${a.id}`}>{t('القرار')}</label>
                  <select id={`d-${a.id}`} name="decision" defaultValue="accepted">
                    <option value="accepted">{t('قبول الاعتراض')}</option>
                    <option value="rejected">{t('رفض الاعتراض')}</option>
                  </select>
                  <label htmlFor={`n-${a.id}`}>{t('ملاحظة القرار')}</label>
                  <textarea id={`n-${a.id}`} name="resolution_note" rows={3} />
                  <button className="button" type="submit">
                    {t('سجل القرار')}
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
