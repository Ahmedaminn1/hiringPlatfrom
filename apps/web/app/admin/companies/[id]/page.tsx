import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminCompanies, getCompanyJobs } from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { dateLabel, jobStatusLabel, numberLabel, SUBSCRIPTION_LABELS, SUSPEND_REASONS, VERIFICATION_LABELS } from '../../../../lib/labels';
import { getLangAndT } from '../../../../lib/i18n/server';
import { Outcome } from '../../outcome';
import { Chip, Figure, Figures, HEAD, ROW, jobTone, verificationTone } from '../../browse/ui';
import { suspendAction, unsuspendAction } from './actions';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('شركة — وظفني'), robots: { index: false, follow: false } };
}

const COLS = 'adm-c-jobs';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminCompany({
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
  const here = `/admin/companies/${id}`;
  const sp = await searchParams;
  const all = await loadForAdmin(here, getAdminCompanies);
  const company = all?.find((c) => c.id === id);
  if (all && !company) notFound();
  const jobs = company ? await loadForAdmin(here, (tk) => getCompanyJobs(id, tk)) : null;
  const suspended = company?.status === 'suspended';

  return (
    <main className="stitch adm-page">
      <p>
        <Link href="/admin/browse/companies" className="font-label text-label-lg adm-link">
          {t('كل الشركات')}
        </Link>
      </p>
      {!company ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل الشركة دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <>
          <header className="adm-stack" style={{ gap: '1rem' }}>
            <div className="adm-stack">
              <h1 dir="auto" className="font-headline text-headline-lg text-light-on-surface">
                {company.name}
              </h1>
              <div className="adm-chips">
                <Chip tone={verificationTone(company.verification)}>
                  {t(VERIFICATION_LABELS[company.verification] ?? company.verification)}
                </Chip>
                {suspended ? <Chip tone="bad">{t('موقوفة')}</Chip> : null}
                <span className="font-body text-body-md text-light-on-surface-variant">
                  {company.subscription_status
                    ? `${t(SUBSCRIPTION_LABELS[company.subscription_status] ?? company.subscription_status)}${
                        company.current_period_end ? ` ${t('لحد {date}', { date: dateLabel(company.current_period_end, loc) ?? '' })}` : ''
                      }`
                    : t('مفيش اشتراك')}
                </span>
              </div>
              {company.owner_email ? (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {company.owner_name} <span dir="ltr">{company.owner_email}</span>
                </p>
              ) : null}
            </div>
            <Figures
              items={[
                { label: t('الوظايف'), value: numberLabel(company.jobs_count ?? 0, loc) },
                { label: t('المتقدمين'), value: numberLabel(company.applicants_count ?? 0, loc) },
              ]}
            />
          </header>

          <Outcome sp={sp} done={t('اتسجّل.')} />

          <section aria-labelledby="jobs-h" className="adm-section">
            <h2 id="jobs-h" className="font-title text-title-lg text-light-on-surface">
              {t('الوظايف')}
            </h2>
            {!jobs ? (
              <p className="error" role="alert">
                {t('مقدرناش نحمّل الوظايف دلوقتي. جرّب تاني.')}
              </p>
            ) : jobs.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant">{t('الشركة لسه منزلتش وظايف.')}</p>
            ) : (
              <div>
                <div className={`${HEAD} ${COLS}`} aria-hidden="true">
                  <span>{t('الوظيفة')}</span>
                  <span>{t('الحالة')}</span>
                  <span>{t('المتقدمين')}</span>
                  <span>{t('القايمة المختصرة')}</span>
                </div>
                <ul>
                  {jobs.map((j) => (
                    <li key={j.id} className={`${ROW} ${COLS}`}>
                      <div className="adm-stack">
                        <Link dir="auto" href={`/admin/companies/${company.id}/jobs/${j.id}`} className="font-title text-title-md adm-link">
                          {j.title}
                        </Link>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {j.city}
                          {j.published_at ? ` — ${t('اتنشرت {date}', { date: dateLabel(j.published_at, loc) ?? '' })}` : ''}
                        </span>
                      </div>
                      <span>
                        <Chip tone={jobTone(j.status)}>{t(jobStatusLabel(j.status))}</Chip>
                      </span>
                      <Figure label={t('المتقدمين')} value={numberLabel(j.applicants ?? 0, loc)} />
                      <Figure label={t('القايمة المختصرة')} value={numberLabel(j.shortlisted ?? 0, loc)} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <section aria-labelledby="stop-h" className="adm-stop">
            <h2 id="stop-h" className="font-title text-title-lg text-light-on-surface">
              {suspended ? t('الشركة موقوفة') : t('وقف الشركة')}
            </h2>
            {suspended ? (
              <form action={unsuspendAction} className="form">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t('وظايفها مش ظاهرة في الموقع، ومحدش يقدر يقدّم عليها، ومتقدرش تنشر ولا تحدد مقابلات ولا تبعت عروض جديدة.')}
                </p>
                <input type="hidden" name="id" value={company.id} />
                <label htmlFor="un-note">{t('ملاحظة (اختياري)')}</label>
                <input id="un-note" name="note" type="text" maxLength={500} />
                <button className="button" type="submit">
                  {t('رجّع الشركة')}
                </button>
              </form>
            ) : (
              <details className="admin-fold">
                <summary className="button secondary cursor-pointer">{t('أوقف الشركة')}</summary>
                <form action={suspendAction} className="form">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {t(
                      'وظايف الشركة هتختفي من الموقع، ومحدش هيقدر يقدّم عليها، والشركة مش هتقدر تنشر ولا تحدد مقابلات ولا تبعت عروض جديدة. المتقدمين الحاليين بيفضلوا ظاهرين ليها. تقدر ترجّعها في أي وقت.',
                    )}
                  </p>
                  <input type="hidden" name="id" value={company.id} />
                  <label htmlFor="st-reason">{t('السبب')}</label>
                  <select id="st-reason" name="reason_code" required defaultValue="">
                    <option value="">{t('اختار السبب')}</option>
                    {Object.entries(SUSPEND_REASONS).map(([code, label]) => (
                      <option key={code} value={code}>
                        {t(label)}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="st-note">{t('ملاحظة (اختياري)')}</label>
                  <input id="st-note" name="note" type="text" maxLength={500} />
                  <label className="choice">
                    <input type="checkbox" name="confirm" required /> {t('أكّد إيقاف الشركة دلوقتي')}
                  </label>
                  <button className="button" type="submit">
                    {t('أوقف الشركة')}
                  </button>
                </form>
              </details>
            )}
          </section>
        </>
      )}
    </main>
  );
}
