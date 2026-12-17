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
  confirm: msg('علّم على التأكيد الأول.'),
  failed: msg('مقدرناش نسحب الموافقة. جرّب تاني.'),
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
    <main>
      <h1>{t('موافقاتي وبياناتي')}</h1>
      <p>{t('كل موافقة لغرض واحد. تقدر تسحبها في أي وقت، والسحب بيتنفذ فورًا.')}</p>
      <nav className="me-nav" aria-label={t('حسابي')}>
        <Link href="/me/applications">{t('طلباتي')}</Link>
        <Link href="/me/profile">{t('ملفي')}</Link>
      </nav>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل الصفحة دلوقتي. جرّب تاني.')}
        </p>
      ) : (
        <>
          <section className="panel" aria-labelledby="consents">
            <h2 id="consents">{t('موافقاتي')}</h2>
            {outcome ? (
              <p className="notice" role="status">
                {outcome}
              </p>
            ) : null}
            {data.consents.every((c) => c.withdrawn_at) ? <p className="hint">{t('مفيش موافقات سارية.')}</p> : null}
            <ul className="rows">
              {data.consents.map((c) => (
                <li key={c.id}>
                  <div className="row-head">
                    <div>
                      <h3>{t(c.purpose_label_ar)}</h3>
                      <p className="hint">
                        {t('من {date}', { date: dateLabel(c.granted_at, loc) ?? '' })}
                        {c.withdrawn_at ? ` — ${t('اتسحبت {date}', { date: dateLabel(c.withdrawn_at, loc) ?? '' })}` : ''}
                      </p>
                    </div>
                    <span className={c.withdrawn_at ? 'pill off' : 'pill on'}>{c.withdrawn_at ? t('مسحوبة') : t('مفعّلة')}</span>
                  </div>
                  {c.withdrawn_at ? null : (
                    <form action={withdrawConsentAction} className="inline-form">
                      <input type="hidden" name="id" value={c.id} />
                      <label className="choice">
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

          <section className="panel" aria-labelledby="viewed">
            <h2 id="viewed">{t('مين شاف بياناتي')}</h2>
            {data.access.length === 0 ? (
              <p className="hint">{t('لسه مفيش شركة فتحت بياناتك.')}</p>
            ) : (
              <ul className="rows table" aria-label={t('مين شاف بياناتي')}>
                {data.access.map((a, i) => (
                  <li key={i}>
                    <strong>{a.company_name}</strong>
                    <span>{auditActionLabel(a.action)}</span>
                    <span className="hint">{dateTimeLabel(a.at, loc)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="pair">
            <section className="panel" aria-labelledby="copy">
              <h2 id="copy">{t('نزّل نسخة من بياناتي')}</h2>
              <p>{t('ملف فيه بروفايلك وطلباتك وموافقاتك.')}</p>
              <form action="/me/privacy/export" method="post" className="form">
                <button className="button secondary" type="submit">
                  {t('نزّل كل بياناتي')}
                </button>
              </form>
            </section>
            <section className="panel danger-zone" aria-labelledby="erase">
              <h2 id="erase">{t('امسح ملفي')}</h2>
              <p>{t('بيتنفذ خلال 30 يوم، وطلباتك المفتوحة هتتسحب.')}</p>
              <DeletionForm />
            </section>
          </div>

          <section className="panel" aria-labelledby="appeals">
            <h2 id="appeals">{t('الاعتراضات')}</h2>
            {data.appeals.length > 0 ? (
              <ul className="rows" aria-label={t('اعتراضاتي')}>
                {data.appeals.map((a) => (
                  <li key={a.id}>
                    {appealKindLabel(a.kind)} — {appealStatusLabel(a.status)} — {dateLabel(a.created_at, loc)}
                    {a.resolution_note ? ` — ${a.resolution_note}` : ''}
                  </li>
                ))}
              </ul>
            ) : null}
            {data.applications.length > 0 ? (
              <AppealForm applications={data.applications.map((a) => ({ id: a.id, title: a.job.title }))} />
            ) : (
              <p className="hint">{t('الاعتراض بيكون على طلب قدّمته.')}</p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
