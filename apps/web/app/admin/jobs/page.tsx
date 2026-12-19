import { msg } from '../../../lib/i18n/lang';
import { getReviewQueue, type ReviewItem } from '../../../lib/admin';
import { requireAdminToken } from '../../../lib/admin-session';
import { ApiError } from '../../../lib/api';
import {
  JOB_RETURN_REASONS,
  dateTimeLabel,
  employmentLabel,
  numberLabel,
  reviewFlagLabel,
  salaryLabel,
  verificationLabel,
  workDaysLabel,
  workplaceLabel,
} from '../../../lib/labels';
import { redirect } from 'next/navigation';
import { reviewAction } from './actions';
import { getLangAndT } from '../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('مراجعة الوظايف — وظفني'), robots: { index: false, follow: false } };
}

const HERE = '/admin/jobs';
const DONE: Record<string, string> = { publish: msg('الوظيفة اتنشرت.'), return_to_company: msg('الوظيفة رجعت للشركة ومعاها السبب.') };
const PROBLEMS: Record<string, string> = {
  reason_required: msg('اختار سبب الإرجاع.'),
  company_not_verified: msg('مينفعش تتنشر: الشركة لسه مش موثّقة.'),
  plan_open_jobs_limit: msg('مينفعش تتنشر: الشركة وصلت للحد الأقصى للوظايف المفتوحة في باقتها.'),
  job_not_pending_review: msg('الوظيفة دي مبقتش في المراجعة.'),
  job_title_required: msg('مينفعش تتنشر: لازم الشركة تختار المسمى الوظيفي من القايمة. رجّعها لها.'),
  failed: msg('حصل خطأ ومقدرناش نكمّل. جرّب تاني.'),
};

export default async function ReviewQueue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const token = await requireAdminToken(HERE);
  let jobs: ReviewItem[] | null = null;
  try {
    const r = await getReviewQueue(token);
    if (r.ok) jobs = r.data;
    else if (r.problem.status === 401) redirect(`/admin/session/refresh?next=${encodeURIComponent(HERE)}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  const doneKey = typeof sp.done === 'string' ? DONE[sp.done] : undefined;
  const done = doneKey ? t(doneKey) : undefined;
  const problem = typeof sp.problem === 'string' ? t(PROBLEMS[sp.problem] ?? PROBLEMS.failed ?? '') : undefined;

  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('مراجعة الوظايف')}</h1>
      {done ? (
        <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
          {done}
        </p>
      ) : null}
      {problem ? (
        <p className="error" role="alert">
          {problem}
        </p>
      ) : null}
      {!jobs ? (
        <section className="state" role="alert">
          <p>{t('مقدرناش نحمّل القايمة دلوقتي. حدّث الصفحة وجرّب تاني.')}</p>
        </section>
      ) : jobs.length === 0 ? (
        <section className="state">
          <p>{t('مفيش وظايف مستنية مراجعة.')}</p>
        </section>
      ) : (
        <>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t('{n} مستنية، الأقدم الأول.', { n: numberLabel(jobs.length, loc) })}
          </p>
          {jobs.map((j) => (
            <Job key={j.id} job={j} />
          ))}
        </>
      )}
    </main>
  );
}

async function Job({ job: j }: { job: ReviewItem }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const { salary, schedule } = j;
  const facts: [string, string | null][] = [
    [msg('المكان'), `${j.city} — ${t(workplaceLabel(j.workplace))}`],
    [msg('نوع التوظيف'), t(employmentLabel(j.employment_type))],
    [
      msg('المرتب'),
      salary.min !== null && salary.max !== null ? salaryLabel({ min: salary.min, max: salary.max, basis: salary.basis ?? '' }, loc) : null,
    ],
    [msg('أيام الشغل'), schedule.work_days?.length ? workDaysLabel(schedule.work_days, loc) : null],
    [msg('المواعيد'), schedule.start_time ? `${schedule.start_time} – ${schedule.end_time}` : null],
    [msg('ساعات الأسبوع'), schedule.weekly_hours !== null ? numberLabel(schedule.weekly_hours, loc) : null],
    [msg('اتبعتت'), dateTimeLabel(j.submitted_at, loc)],
  ];
  return (
    <article className="job" aria-labelledby={`t-${j.id}`}>
      <h2 id={`t-${j.id}`}>{j.title}</h2>
      <p className="company">
        {j.company_name} — {t(verificationLabel(j.company_verification))}
      </p>
      {j.times_returned > 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('رجعت للشركة قبل كده {n} مرة.', { n: numberLabel(j.times_returned, loc) })}
        </p>
      ) : null}
      {j.flags.length > 0 ? (
        <ul className="error" aria-label={msg('حاجات تتراجع')}>
          {j.flags.map((f) => (
            <li key={f}>{t(reviewFlagLabel(f))}</li>
          ))}
        </ul>
      ) : null}
      <dl className="facts-list">
        {facts.map(([term, value]) =>
          value ? (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <h3 className="font-title text-title-md text-light-on-surface">{msg('الوصف')}</h3>
      <p className="description">{j.description}</p>
      {j.requirements.length > 0 ? (
        <>
          <h3 className="font-title text-title-md text-light-on-surface">{msg('الشروط')}</h3>
          <ul>
            {j.requirements.map((r, i) => (
              <li key={i}>
                {r.text} ({r.kind === 'must' ? msg('أساسي') : msg('إضافي')})
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <form action={reviewAction}>
        <input type="hidden" name="id" value={j.id} />
        <input type="hidden" name="decision" value="publish" />
        <button className="button" type="submit">
          {msg('انشر الوظيفة')}
        </button>
      </form>
      <details>
        <summary>{msg('رجّعها للشركة')}</summary>
        <form action={reviewAction} className="form">
          <input type="hidden" name="id" value={j.id} />
          <input type="hidden" name="decision" value="return_to_company" />
          <label htmlFor={`reason-${j.id}`}>{msg('السبب')}</label>
          <select id={`reason-${j.id}`} name="reason_code" required defaultValue="">
            <option value="">{msg('اختار السبب')}</option>
            {Object.entries(JOB_RETURN_REASONS).map(([code, label]) => (
              <option key={code} value={code}>
                {t(label)}
              </option>
            ))}
          </select>
          <label htmlFor={`note-${j.id}`}>{msg('ملاحظة للشركة (اختياري)')}</label>
          <textarea id={`note-${j.id}`} name="note" rows={3} maxLength={1000} />
          <button className="button secondary" type="submit">
            {msg('ابعت الإرجاع')}
          </button>
        </form>
      </details>
    </article>
  );
}
