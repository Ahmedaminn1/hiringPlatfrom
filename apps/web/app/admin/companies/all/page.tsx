import { msg } from '../../../../lib/i18n/lang';
import Link from 'next/link';
import {
  getAdminCompanies,
  getPlans,
  listCompanyDocuments,
  type AdminCompany,
  type CompanyDocument,
  type Plan,
} from '../../../../lib/admin';
import { loadForAdmin } from '../../../../lib/admin-page';
import { ApiError } from '../../../../lib/api';
import { DOCUMENT_STATUS, DOCUMENT_TYPES } from '../../../../lib/documents';
import { dateLabel, SUBSCRIPTION_LABELS, VERIFICATION_LABELS, VERIFICATION_REASONS } from '../../../../lib/labels';
import { Outcome } from '../../outcome';
import { callAction, paymentAction, trialAction, verificationAction } from './actions';
import { SetupLinkForm } from './setup-link';
import { getLangAndT } from '../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('كل الشركات — وظفني'), robots: { index: false, follow: false } };
}

async function plansOrNone(): Promise<Plan[]> {
  try {
    const r = await getPlans();
    return r.ok ? r.data : [];
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return [];
  }
}

/** The documents of each company waiting for a decision. */
async function documentsOf(companies: AdminCompany[]): Promise<Map<string, CompanyDocument[]>> {
  const waiting = companies.filter((c) => c.verification === 'pending');
  const lists = await Promise.all(waiting.map((c) => loadForAdmin('/admin/companies/all', (t) => listCompanyDocuments(c.id, t))));
  return new Map(waiting.map((c, i) => [c.id, lists[i] ?? []]));
}

function PlanSelect({ id, plans }: { id: string; plans: Plan[] }) {
  return (
    <>
      <label htmlFor={id}>{msg('الباقة')}</label>
      <select id={id} name="plan" defaultValue="growth">
        {plans.map((p) => (
          <option key={p.code} value={p.code}>
            {p.name_ar}
          </option>
        ))}
      </select>
    </>
  );
}

/** A company may upload the same paper again: the newest of each kind first, the earlier ones folded away. */
function newestByType(documents: CompanyDocument[]) {
  const sorted = [...documents].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const latest = sorted.filter((d, i) => sorted.findIndex((x) => x.doc_type === d.doc_type) === i);
  return { latest, older: sorted.filter((d) => !latest.includes(d)) };
}

async function DocumentButton({ d }: { d: CompanyDocument }) {
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <form action={`/admin/companies/documents/${d.id}`} method="post" className="form">
      <button className="button secondary" type="submit">
        {t('نزّل {type} — {status} — {date}', {
          type: t(DOCUMENT_TYPES[d.doc_type] ?? d.doc_type),
          status: t(DOCUMENT_STATUS[d.status] ?? d.status),
          date: dateLabel(d.created_at, loc) ?? '',
        })}
      </button>
    </form>
  );
}

async function Verification({ c, documents }: { c: AdminCompany; documents: CompanyDocument[] }) {
  const loc = await getLangAndT();
  const { t } = loc;
  return (
    <details className="admin-fold open:w-full">
      <summary className="button secondary cursor-pointer">{msg('مراجعة التوثيق')}</summary>
      {documents.length === 0 ? <p className="font-body text-body-md text-light-on-surface-variant">{msg('مفيش مستندات.')}</p> : null}
      {newestByType(documents).latest.map((d) => (
        <DocumentButton key={d.id} d={d} />
      ))}
      {newestByType(documents).older.length > 0 ? (
        <details className="older-docs">
          <summary>{t('نسخ أقدم ({n})', { n: newestByType(documents).older.length })}</summary>
          {newestByType(documents).older.map((d) => (
            <DocumentButton key={d.id} d={d} />
          ))}
        </details>
      ) : null}
      <form action={callAction} className="form">
        <input type="hidden" name="id" value={c.id} />
        <label htmlFor={`ph-${c.id}`}>{msg('الرقم اللي اتصلت بيه')}</label>
        <input id={`ph-${c.id}`} name="phone" type="tel" dir="ltr" required />
        <label htmlFor={`res-${c.id}`}>{msg('نتيجة المكالمة')}</label>
        <select id={`res-${c.id}`} name="result" defaultValue="passed">
          <option value="passed">{msg('نجحت')}</option>
          <option value="failed">{msg('فشلت')}</option>
          <option value="no_answer">{msg('محدش رد')}</option>
        </select>
        <button className="button secondary" type="submit">
          {msg('سجّل المكالمة')}
        </button>
      </form>
      <form action={verificationAction} className="form">
        <input type="hidden" name="id" value={c.id} />
        <label htmlFor={`why-${c.id}`}>{msg('السبب (لو مش هتوثّقها)')}</label>
        <select id={`why-${c.id}`} name="reason_code" defaultValue="">
          <option value="">{msg('اختار السبب')}</option>
          {Object.entries(VERIFICATION_REASONS).map(([code, label]) => (
            <option key={code} value={code}>
              {t(label)}
            </option>
          ))}
        </select>
        <button className="button" type="submit" name="decision" value="verified">
          {msg('وثّق الشركة')}
        </button>
        <button className="button secondary" type="submit" name="decision" value="needs_correction">
          {msg('اطلب تصحيح')}
        </button>
        <button className="button secondary" type="submit" name="decision" value="rejected">
          {msg('ارفض')}
        </button>
      </form>
    </details>
  );
}

function Subscription({ c, plans }: { c: AdminCompany; plans: Plan[] }) {
  return (
    <details className="admin-fold open:w-full">
      <summary className="button secondary cursor-pointer">{msg('الاشتراك')}</summary>
      {c.plan_code ? null : (
        <form action={trialAction} className="form">
          <input type="hidden" name="id" value={c.id} />
          <PlanSelect id={`tp-${c.id}`} plans={plans} />
          <label className="choice">
            <input type="checkbox" name="founding" /> {msg('شريك مؤسس')}
          </label>
          <button className="button" type="submit">
            {msg('ابدأ الفترة التجريبية')}
          </button>
        </form>
      )}
      <form action={paymentAction} className="form">
        <input type="hidden" name="id" value={c.id} />
        <PlanSelect id={`pp-${c.id}`} plans={plans} />
        <label htmlFor={`am-${c.id}`}>{msg('المبلغ بالجنيه')}</label>
        <input id={`am-${c.id}`} name="amount" type="text" inputMode="decimal" dir="ltr" required />
        <label htmlFor={`rf-${c.id}`}>{msg('رقم العملية (فوري أو محفظة)')}</label>
        <input id={`rf-${c.id}`} name="ref" type="text" dir="ltr" required minLength={3} maxLength={100} />
        <label htmlFor={`dy-${c.id}`}>{msg('عدد الأيام')}</label>
        <input id={`dy-${c.id}`} name="days" type="text" inputMode="numeric" dir="ltr" defaultValue="30" required />
        <button className="button secondary" type="submit">
          {msg('سجّل الدفعة')}
        </button>
      </form>
    </details>
  );
}

export default async function AllCompanies({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const all = await loadForAdmin('/admin/companies/all', getAdminCompanies);
  const q = typeof sp.q === 'string' ? sp.q.trim().toLowerCase() : '';
  const show = typeof sp.show === 'string' && Object.hasOwn(VERIFICATION_LABELS, sp.show) ? sp.show : undefined;
  const companies =
    all?.filter(
      (c) =>
        (!show || c.verification === show) && (!q || `${c.name} ${c.owner_email ?? ''} ${c.owner_name ?? ''}`.toLowerCase().includes(q)),
    ) ?? null;
  const plans = companies ? await plansOrNone() : [];
  const documents = companies ? await documentsOf(companies) : new Map<string, CompanyDocument[]>();
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('كل الشركات')}</h1>
      <p>
        <Link href="/admin/companies" className="font-label text-label-lg text-light-primary hover:underline">
          {t('شركة جديدة وطلبات الشركات')}
        </Link>
      </p>
      <Outcome sp={sp} done={t('اتسجّل.')} />
      <form action="/admin/companies/all" method="get" className="flex flex-col gap-gutter-xs" role="search">
        <label htmlFor="q" className="font-label text-label-md text-light-on-surface">
          {t('دوّر باسم الشركة أو صاحبها')}
        </label>
        <div className="flex items-center gap-gutter-sm">
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            autoComplete="off"
            className="flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5"
          />
          {show ? <input type="hidden" name="show" value={show} /> : null}
          <button type="submit" className="button">
            {t('بحث')}
          </button>
        </div>
      </form>
      <nav className="filters" aria-label={t('حالة التوثيق')}>
        <Link href="/admin/companies/all" aria-current={show ? undefined : 'page'}>
          {t('الكل')}
        </Link>
        {['pending', 'verified', 'not_submitted'].map((s) => (
          <Link key={s} href={`/admin/companies/all?show=${s}`} aria-current={show === s ? 'page' : undefined}>
            {t(VERIFICATION_LABELS[s] ?? s)}
          </Link>
        ))}
      </nav>
      {!companies ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمّل الشركات دلوقتي. جرّب تاني.')}
        </p>
      ) : companies.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {q || show ? t('مفيش شركات بالبحث ده.') : t('لسه مفيش شركات.')}
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-gutter-md">
          {companies.map((c) => (
            <li
              key={c.id}
              aria-label={c.name}
              className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-title text-title-lg text-light-on-surface">{c.name}</h2>
                  {c.owner_email ? (
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {c.owner_name} — <span dir="ltr">{c.owner_email}</span>
                    </p>
                  ) : null}
                </div>
                <span className="status px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {t(VERIFICATION_LABELS[c.verification] ?? c.verification)}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {c.subscription_status
                  ? `${t('الاشتراك: {status}', { status: t(SUBSCRIPTION_LABELS[c.subscription_status] ?? c.subscription_status) })}${c.current_period_end ? ` ${t('لحد {date}', { date: dateLabel(c.current_period_end, loc) ?? '' })}` : ''}`
                  : t('مفيش اشتراك')}
              </p>
              <div className="flex flex-wrap items-start gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
                {c.verification === 'pending' ? <Verification c={c} documents={documents.get(c.id) ?? []} /> : null}
                <Subscription c={c} plans={plans} />
                {c.owner_staff_id && c.owner_email ? <SetupLinkForm staffId={c.owner_staff_id} email={c.owner_email} /> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
