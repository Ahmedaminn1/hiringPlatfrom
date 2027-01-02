import Link from 'next/link';
import { getSettings } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { adminMe, can, isOwner } from '../../../lib/admin-me';
import { INTERNSHIP_STATUS, listAdminInternships } from '../../../lib/internships';
import { CATEGORY_LABELS } from '../../../lib/job-form';
import { dateLabel, numberLabel } from '../../../lib/labels';
import { Outcome } from '../outcome';
import { launchAction, programAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('دفعات التدريب — وظفني'), robots: { index: false, follow: false } };
}

export default async function AdminInternships({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const here = '/admin/internships';
  const settings = await loadForAdmin(here, getSettings);
  const items = await loadForAdmin(here, listAdminInternships);
  const me = await adminMe();
  const launched = settings?.internships_public_enabled === true;
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('دفعات التدريب')}</h1>
      <p>{t('افتح دفعة جديدة، والشركات تضيف تدريباتها جواها. الصفحة العامة بتظهر بس لما الإطلاق يتفعل.')}</p>
      <Outcome sp={sp} done={t('تمام، اتسجل.')} />
      <section className="panel" aria-labelledby="launch">
        <h2 id="launch" className="font-title text-title-lg text-light-on-surface">
          {t('الإطلاق للجمهور')}
        </h2>
        <p>
          {launched
            ? t('التدريب المدفوع ظاهر للجمهور. الدفعة بتظهر لما يبقى فيها شركات منشورة كفاية.')
            : t('التدريب المدفوع لسه مقفول عن الجمهور: صفحة «التدريب» بتقول «هيتفتح قريبا».')}
        </p>
        {isOwner(me) ? (
          <form action={launchAction} className="inline-form">
            <input type="hidden" name="on" value={launched ? '0' : '1'} />
            <button className={launched ? 'button secondary danger' : 'button'} type="submit">
              {launched ? t('اقفل التدريب عن الجمهور') : t('افتح التدريب للجمهور')}
            </button>
          </form>
        ) : null}
        <p className="font-body text-body-md text-light-on-surface-variant">{t('لمشرف أول بس، وبيتسجل في سجل العمليات.')}</p>
      </section>
      <section aria-labelledby="all">
        <h2 id="all" className="font-title text-title-lg text-light-on-surface">
          {t('كل التدريبات')}
        </h2>
        {!items ? (
          <p className="error" role="alert">
            {t('مقدرناش نحمل التدريبات دلوقتي. جرب تاني.')}
          </p>
        ) : items.length === 0 ? (
          <section className="state">
            <p>{t('مفيش شركة ضافت تدريب لسه.')}</p>
          </section>
        ) : (
          <ul className="panel rows" aria-label={t('كل التدريبات')}>
            {items.map((i) => (
              <li key={i.id} className="row-head">
                <div>
                  <h3 dir="auto" className="font-title text-title-md text-light-on-surface">
                    {i.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    <bdi>{i.company_name}</bdi> · {i.program_title ?? t('من غير دفعة')} ·{' '}
                    {t('يبدأ {date}', { date: dateLabel(i.starts_on, loc) ?? '' })} · {t('{n} أماكن', { n: numberLabel(i.seats, loc) })} ·{' '}
                    {t('{n} جنيه في الشهر', { n: numberLabel(i.stipend_monthly, loc) })}
                  </p>
                </div>
                <span className={`pill ${i.status === 'published' ? 'on' : 'off'}`}>{t(INTERNSHIP_STATUS[i.status])}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('الصفحة اللي الجمهور هيشوفها:')} <Link href="/internships">{t('التدريب المدفوع')}</Link>
        </p>
      </section>
      {can(me, 'internships.manage') ? (
        <>
          <h2 className="font-title text-title-lg text-light-on-surface">{t('افتح دفعة جديدة')}</h2>
          <form action={programAction} className="form">
            <label htmlFor="title">{t('اسم الدفعة')}</label>
            <input id="title" name="title" type="text" maxLength={120} required />
            <label htmlFor="slug">{t('الرابط (حروف إنجليزي صغيرة وشرطة)')}</label>
            <input id="slug" name="slug" type="text" dir="ltr" pattern="[a-z0-9\-]{3,60}" required />
            <label htmlFor="category">{t('القطاع')}</label>
            <select id="category" name="category" defaultValue="content">
              {Object.entries(CATEGORY_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {t(label)}
                </option>
              ))}
            </select>
            <label htmlFor="starts_on">{t('تاريخ البداية')}</label>
            <input id="starts_on" name="starts_on" type="date" dir="ltr" required />
            <label htmlFor="weeks">{t('عدد الأسابيع (4 لـ 12)')}</label>
            <input id="weeks" name="weeks" type="text" inputMode="numeric" dir="ltr" defaultValue="8" />
            <label htmlFor="max_companies">{t('أقصى عدد شركات')}</label>
            <input id="max_companies" name="max_companies" type="text" inputMode="numeric" dir="ltr" defaultValue="5" />
            <label htmlFor="max_interns">{t('أقصى عدد متدربين')}</label>
            <input id="max_interns" name="max_interns" type="text" inputMode="numeric" dir="ltr" defaultValue="12" />
            <label htmlFor="shared_session">{t('الجلسة المشتركة (اختياري)')}</label>
            <input id="shared_session" name="shared_session" type="text" maxLength={300} />
            <button className="button" type="submit">
              {t('افتح الدفعة')}
            </button>
          </form>
        </>
      ) : null}
    </main>
  );
}
