import Link from 'next/link';
import { ApiError } from '../../../lib/api';
import { auditActionLabel } from '../../../lib/audit-labels';
import { listMyApplications, unwrapForPage } from '../../../lib/candidate';
import { appealKindLabel, appealStatusLabel, dateLabel, dateTimeLabel } from '../../../lib/labels';
import { getDataAccess, getMyAppeals } from '../../../lib/privacy';
import { getConsents } from '../../../lib/profile';
import { requireAccessToken } from '../../../lib/session';
import { withdrawConsentAction } from './actions';
import { AppealForm, DeletionForm } from './forms';
import { msg } from '../../../lib/i18n/lang';
import { getLangAndT } from '../../../lib/i18n/server';

const CONSENT_OUTCOME: Record<string, string> = {
  withdrawn: msg('سحبنا الموافقة.'),
  confirm: msg('علم على التأكيد الأول.'),
  failed: msg('مقدرناش نسحب الموافقة. جرب تاني.'),
};

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بياناتي وخصوصيتي — وظفني') };
}

const HERE = '/me/privacy';

async function load(token: string) {
  try {
    const [access, appeals, applications, consents] = await Promise.all([
      getDataAccess(token),
      getMyAppeals(token),
      listMyApplications(token),
      getConsents(token),
    ]);
    return {
      access: unwrapForPage(access, HERE),
      appeals: unwrapForPage(appeals, HERE),
      applications: unwrapForPage(applications, HERE),
      consents: unwrapForPage(consents, HERE),
    };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}

export default async function Privacy({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const outcomeKey = CONSENT_OUTCOME[String((await searchParams).consent ?? '')];
  const outcome = outcomeKey ? t(outcomeKey) : undefined;
  const data = await load(await requireAccessToken(HERE));
  return (
    <main className="stitch flex-1 max-w-4xl w-full mx-auto px-4 sm:px-page-margin py-10 flex flex-col gap-gutter-lg">
      <div className="pro-title-band flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface">{t('موافقاتي وبياناتي')}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {t('كل موافقة لغرض واحد. تقدر تسحبها في أي وقت، والسحب بيتنفذ فورا.')}
        </p>
      </div>
      <nav className="flex flex-wrap gap-gutter-xs" aria-label={t('حسابي')}>
        {[
          { href: '/me/applications', label: t('طلباتي') },
          { href: '/me/profile', label: t('ملفي') },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex items-center min-h-[44px] px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:border-light-primary"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الصفحة دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <section
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            aria-labelledby="consents"
          >
            <h2 id="consents" className="font-headline text-headline-md text-light-on-surface">
              {t('موافقاتي')}
            </h2>
            {outcome ? (
              <p className="notice rounded-lg bg-light-secondary-container text-light-on-secondary-container p-gutter-md" role="status">
                {outcome}
              </p>
            ) : null}
            {data.consents.every((c) => c.withdrawn_at) ? (
              <p className="text-light-on-surface-variant">{t('مفيش موافقات سارية.')}</p>
            ) : null}
            <ul className="flex flex-col divide-y divide-light-outline-variant">
              {data.consents.map((c) => (
                <li key={c.id} className="py-4 flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-gutter-md">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">{t(c.purpose_label_ar)}</h3>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {t('من {date}', { date: dateLabel(c.granted_at, loc) ?? '' })}
                        {c.withdrawn_at ? ` — ${t('اتسحبت {date}', { date: dateLabel(c.withdrawn_at, loc) ?? '' })}` : ''}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-label text-label-sm ${c.withdrawn_at ? 'bg-light-surface-container-high text-light-on-surface-variant' : 'bg-light-secondary-container text-light-on-secondary-container'}`}
                    >
                      {c.withdrawn_at ? t('مسحوبة') : t('مفعلة')}
                    </span>
                  </div>
                  {c.withdrawn_at ? null : (
                    <form action={withdrawConsentAction} className="flex flex-wrap items-center gap-gutter-md">
                      <input type="hidden" name="id" value={c.id} />
                      <label className="inline-flex items-center gap-2 min-h-[44px] font-body text-body-md text-light-on-surface">
                        <input type="checkbox" name="confirm" required /> {t('فاهم إن سحب الموافقة نهائي')}
                      </label>
                      <button className="button secondary danger" type="submit">
                        {t('اسحب الموافقة')}
                      </button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            aria-labelledby="viewed"
          >
            <h2 id="viewed" className="font-headline text-headline-md text-light-on-surface">
              {t('مين شاف بياناتي')}
            </h2>
            {data.access.length === 0 ? (
              <p className="text-light-on-surface-variant">{t('لسه مفيش شركة فتحت بياناتك.')}</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-light-outline-variant">
                <table className="w-full text-right border-collapse" aria-label={t('مين شاف بياناتي')}>
                  <tbody className="divide-y divide-light-outline-variant">
                    {data.access.map((a, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3 font-title text-title-md text-light-on-surface">
                          <bdi>{a.company_name}</bdi>
                        </td>
                        <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant">{t(auditActionLabel(a.action))}</td>
                        <td className="px-4 py-3 font-label text-label-sm text-light-on-surface-variant">{dateTimeLabel(a.at, loc)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <section
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md items-start"
              aria-labelledby="copy"
            >
              <h2 id="copy" className="font-title text-title-lg text-light-on-surface">
                {t('نزل نسخة من بياناتي')}
              </h2>
              <p className="text-body-md text-light-on-surface-variant">{t('ملف فيه بروفايلك وطلباتك وموافقاتك.')}</p>
              <form action="/me/privacy/export" method="post" className="form">
                <button className="button secondary" type="submit">
                  {t('نزل كل بياناتي')}
                </button>
              </form>
            </section>
            <section
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md items-start border-light-error"
              aria-labelledby="erase"
            >
              <h2 id="erase" className="font-title text-title-lg text-light-error">
                {t('امسح ملفي')}
              </h2>
              <p className="text-body-md text-light-on-surface-variant">{t('بيتنفذ خلال 30 يوم، وطلباتك المفتوحة هتتسحب.')}</p>
              <DeletionForm />
            </section>
          </div>

          <section
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            aria-labelledby="appeals"
          >
            <h2 id="appeals" className="font-headline text-headline-md text-light-on-surface">
              {t('الاعتراضات')}
            </h2>
            {data.appeals.length > 0 ? (
              <ul className="flex flex-col divide-y divide-light-outline-variant" aria-label={t('اعتراضاتي')}>
                {data.appeals.map((a) => (
                  <li key={a.id} className="py-3 font-body text-body-md text-light-on-surface">
                    {appealKindLabel(a.kind)} — {appealStatusLabel(a.status)} — {dateLabel(a.created_at, loc)}
                    {a.resolution_note ? ` — ${a.resolution_note}` : ''}
                  </li>
                ))}
              </ul>
            ) : null}
            {data.applications.length > 0 ? (
              <AppealForm applications={data.applications.map((a) => ({ id: a.id, title: a.job.title }))} />
            ) : (
              <p className="text-light-on-surface-variant">{t('الاعتراض بيكون على طلب قدمته.')}</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
