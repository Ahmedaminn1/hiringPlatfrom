import { OwnText } from '../../../own-text';
import { ApplicantAvatar, ApplicantCardInfo } from '../../applicant-card';
import { ContactLines } from '../../../contact-lines';
import { msg } from '../../../../lib/i18n/lang';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { getCompanyJob, listJobApplications, listRejectionReasons, unwrapForCompanyPage, type ApplicantRow } from '../../../../lib/company';
import { EMPLOYER_PROBLEMS } from '../../../../lib/employer-problems';
import {
  appStatusLabel,
  dateLabel,
  employmentLabel,
  applicantsLabel,
  jobReturnReasonLabel,
  jobStatusLabel,
  genderLabel,
  workplaceLabel,
} from '../../../../lib/labels';
import { MIcon } from '../../../material-icons';
import { SelectAll } from './select-all';
import { requireStaffToken } from '../../../../lib/staff-session';
import { bulkMoveAction, jobAction, undoBulkAction } from '../../actions';
import { getLangAndT } from '../../../../lib/i18n/server';
import { Chip, applicationTone, jobTone } from '../../../status-chip';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('وظيفة — وظفني') };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RETURN_REASON = msg('الأدمن رجع الوظيفة للشركة');

export default async function EmployerJob({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const sp = await searchParams;
  const cursor = typeof sp.cursor === 'string' ? sp.cursor : undefined;
  const here = `/employer/jobs/${id}`;
  const token = await requireStaffToken(here);
  const job = unwrapForCompanyPage(await getCompanyJob(id, token).catch(rethrow), here);

  let rows: { items: ApplicantRow[]; next_cursor: string | null } | null = null;
  try {
    rows = unwrapForCompanyPage(await listJobApplications(id, token, { cursor }), here);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  const reasonsResult = await listRejectionReasons(token).catch(() => null);
  const reasons = reasonsResult?.ok ? reasonsResult.data : [];
  const undo = typeof sp.undo === 'string' ? sp.undo : undefined;
  const problemKey = typeof sp.problem === 'string' ? EMPLOYER_PROBLEMS[sp.problem] : undefined;
  const problem = problemKey ? t(problemKey) : undefined;
  // Everyone who applied: the list below is one page of them.
  const applied = Math.max(
    rows?.items.length ?? 0,
    Object.values(job.counts ?? {}).reduce((n, v) => n + v, 0),
  );
  /** "3/4" from the API: nothing to say when the job asks nothing. */
  const answersOf = (answered: string) => {
    const [a = 0, b = 0] = answered.split('/').map(Number);
    return b > 0 ? `${t('إجابات الأسئلة: {a} من {b}', { a, b })} · ` : '';
  };

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <header className="area-band flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-gutter-sm">
            <Link
              href="/employer"
              className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline"
            >
              {t('→ كل الوظايف')}
            </Link>
            <Chip tone={jobTone(job.status)}>{t(jobStatusLabel(job.status))}</Chip>
          </div>
          <h1 dir="auto" className="font-headline text-headline-lg text-light-on-surface">
            {job.title}
          </h1>
          <p className="facts font-body text-body-md text-light-on-surface-variant">
            {job.city} · {t(employmentLabel(job.employment_type))} · {t(workplaceLabel(job.workplace))}
            {genderLabel(job.gender_pref) ? ` · ${t(genderLabel(job.gender_pref) ?? '')}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-gutter-sm">
          {['draft', 'pending_review', 'published', 'paused'].includes(job.status) ? (
            <Link
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md"
              href={`/employer/jobs/${job.id}/edit`}
            >
              <MIcon name="edit" size={16} />
              {t('تعديل الوظيفة')}
            </Link>
          ) : null}
          <Link
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-primary font-label text-label-md"
            href={`${here}/shortlist`}
          >
            <MIcon name="star" size={16} />
            {t('القايمة المختصرة')}
          </Link>
          {job.status === 'published' || job.status === 'paused' ? (
            <details className="withdraw relative">
              <summary className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-error font-label text-label-md cursor-pointer">
                <MIcon name="lock" size={16} />
                {t('قفل الوظيفة')}
              </summary>
              <div className="absolute z-10 mt-2 w-72 end-0 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm shadow-sm">
                <p>{t('كل الطلبات المفتوحة هتترد عليها إن الوظيفة اتقفلت. متأكد؟')}</p>
                <form action={jobAction}>
                  <input type="hidden" name="id" value={job.id} />
                  <input type="hidden" name="op" value="close" />
                  <button className="button secondary" type="submit">
                    {t('أيوه، اقفل الوظيفة')}
                  </button>
                </form>
              </div>
            </details>
          ) : null}
        </div>
      </header>
      {sp.created ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('حفظنا الوظيفة كمسودة.')}
        </p>
      ) : null}
      {sp.saved ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('حفظنا التعديل.')}
        </p>
      ) : null}
      {sp.bulk_moved !== undefined ? (
        <section className="notice" role="status">
          <p>
            {t('طلبات اتنقلت: {n}.', { n: Number(sp.bulk_moved) })}
            {Number(sp.bulk_refused) > 0 ? ` ${t('طلبات حالتها مش بتسمح بالنقل: {n}.', { n: Number(sp.bulk_refused) })}` : ''}
          </p>
          {undo ? (
            <form action={undoBulkAction}>
              <input type="hidden" name="job_id" value={job.id} />
              <input type="hidden" name="undo" value={undo} />
              <button className="button secondary" type="submit">
                {t('تراجع (متاح 30 ثانية)')}
              </button>
            </form>
          ) : null}
        </section>
      ) : null}
      {sp.undone !== undefined ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('طلبات رجعت لحالتها: {n}.', { n: Number(sp.undone) })}
        </p>
      ) : null}
      {sp.submitted ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('نشرنا الوظيفة.')}
        </p>
      ) : null}
      {sp.closed ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {t('قفلنا الوظيفة والطلبات المفتوحة اترد عليها.')}
        </p>
      ) : null}
      {problem ? (
        <p className="error" role="alert">
          {problem}
        </p>
      ) : null}
      {job.review?.decision === 'return_to_company' ? (
        <section className="notice" aria-label={t(RETURN_REASON)}>
          <p>
            {t(RETURN_REASON)}
            {job.review.reason_code ? `: ${t(jobReturnReasonLabel(job.review.reason_code))}` : ''}.
          </p>
          {job.review.note ? <OwnText text={job.review.note} /> : null}
        </section>
      ) : null}

      {job.status === 'draft' ? (
        <form action={jobAction}>
          <input type="hidden" name="id" value={job.id} />
          <input type="hidden" name="op" value="submit" />
          <button className="button" type="submit">
            {t('انشر الوظيفة')}
          </button>
        </form>
      ) : null}
      {!rows ? (
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمل المتقدمين دلوقتي. جرب تاني.')}</p>
          <Link className="button" href={here}>
            {t('حاول تاني')}
          </Link>
        </section>
      ) : rows.items.length === 0 && !cursor ? (
        <section className="state" aria-live="polite">
          <p>{t('لسه محدش قدم على الوظيفة دي.')}</p>
        </section>
      ) : (
        <form action={bulkMoveAction} className="form split-form grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
          <input type="hidden" name="job_id" value={job.id} />
          <section className="min-w-0 flex flex-col gap-gutter-md" aria-labelledby="applicants-h">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 id="applicants-h" className="font-headline text-headline-md text-light-on-surface flex items-center gap-gutter-sm">
                  {t('المتقدمين')}
                  <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-sm tabular-nums whitespace-nowrap">
                    {applicantsLabel(applied, loc)}
                  </span>
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">{t('الدرجات لسه مش محسوبة، فالترتيب بالأحدث.')}</p>
              </div>
              <SelectAll />
            </div>
            <ul className="flex flex-col gap-gutter-sm" aria-label={t('المتقدمين')}>
              {rows.items.map((a) => (
                <li
                  key={a.application_id}
                  className="job applicant rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-md"
                >
                  <ApplicantAvatar a={a} />
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        <Link href={`/employer/applications/${a.application_id}`}>
                          <bdi>{a.candidate_display_name}</bdi>
                        </Link>
                      </h3>
                      <Chip tone={applicationTone(a.status)}>{t(appStatusLabel(a.status))}</Chip>
                    </div>
                    <p className="facts font-body text-body-md text-light-on-surface-variant">
                      {a.city ?? t('مدينة غير محددة')} · {answersOf(a.answered)}
                      {t('قدم {date}', { date: dateLabel(a.applied_at, loc) ?? '' })}
                    </p>
                    <ApplicantCardInfo card={a.card} />
                    {a.contact ? <ContactLines contact={a.contact} t={t} compact /> : null}
                  </div>
                  <Link
                    href={`/employer/applications/${a.application_id}`}
                    className="inline-flex items-center min-h-[44px] font-label text-label-md text-light-primary hover:underline shrink-0"
                  >
                    {t('عرض الملف')}
                  </Link>
                  <label className="check inline-flex items-center justify-center min-w-[44px] min-h-[44px]">
                    <input type="checkbox" name="ids" value={a.application_id} className="w-5 h-5" />
                    <span className="sr-only">{t('علم {name}', { name: a.candidate_display_name })}</span>
                  </label>
                </li>
              ))}
            </ul>
            {rows.next_cursor ? (
              <Link className="button secondary" href={`${here}?cursor=${encodeURIComponent(rows.next_cursor)}`}>
                {t('اعرض أكتر')}
              </Link>
            ) : null}
          </section>
          <fieldset className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <legend className="px-2 font-title text-title-md text-light-on-surface">{t('نقل المعلمين')}</legend>
            <label htmlFor="bulk_to">{t('انقلهم لـ')}</label>
            <select id="bulk_to" name="to" defaultValue="under_review">
              <option value="under_review">{t('المراجعة')}</option>
              <option value="shortlisted">{t('القايمة المختصرة')}</option>
              <option value="rejected">{t('استبعاد')}</option>
            </select>
            <label htmlFor="bulk_reason">{t('سبب الاستبعاد (للاستبعاد بس)')}</label>
            <select id="bulk_reason" name="reason_code" defaultValue="">
              <option value="">{t('اختار السبب')}</option>
              {reasons.map((r) => (
                <option key={r.code} value={r.code}>
                  {t(r.label_ar)}
                </option>
              ))}
            </select>
            <label htmlFor="bulk_note">{t('ملاحظة (اختياري)')}</label>
            <textarea id="bulk_note" name="note" maxLength={1000} rows={3} />
            <button className="button" type="submit">
              {t('انقل المعلمين')}
            </button>
          </fieldset>
        </form>
      )}
    </main>
  );
}

function rethrow(e: unknown): never {
  throw e;
}
