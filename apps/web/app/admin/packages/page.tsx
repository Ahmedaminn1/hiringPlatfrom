import { getAdminPlans, type AdminPlan } from '../../../lib/admin';
import { loadForAdmin } from '../../../lib/admin-page';
import { adminMe, can } from '../../../lib/admin-me';
import { numberLabel } from '../../../lib/labels';
import { getLangAndT } from '../../../lib/i18n/server';
import { Outcome } from '../outcome';
import { savePlanAction } from './actions';
import { Chip } from '../../status-chip';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('الباقات — وظفني'), robots: { index: false, follow: false } };
}

export default async function Packages({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const loc = await getLangAndT();
  const { t } = loc;
  const sp = await searchParams;
  const plans = await loadForAdmin('/admin/packages', getAdminPlans);
  const edits = can(await adminMe(), 'packages.manage');
  const limit = (n: number | null) => (n === null ? t('من غير حد') : numberLabel(n, loc));

  const form = (p: AdminPlan | null) => {
    const id = p?.code ?? 'new';
    const field = (name: string, label: string, value: string | number | null | undefined, required: boolean) => (
      <div>
        <label htmlFor={`${name}-${id}`}>{label}</label>
        <input
          id={`${name}-${id}`}
          name={name}
          type={name === 'name' ? 'text' : 'number'}
          inputMode={name === 'name' ? undefined : 'numeric'}
          min={name === 'name' ? undefined : name === 'price' ? 0 : 1}
          maxLength={name === 'name' ? 60 : undefined}
          defaultValue={value ?? ''}
          required={required}
        />
      </div>
    );
    return (
      <form action={savePlanAction} className="form">
        <input type="hidden" name="code" value={p?.code ?? ''} />
        <div className="plan-fields">
          {field('name', t('اسم الباقة'), p?.name_ar, true)}
          {field('price', t('السعر بالجنيه'), p?.price_egp, true)}
          {field('days', t('المدة بالأيام'), p?.duration_days ?? 30, true)}
          {field('jobs', t('عدد إعلانات الوظايف'), p?.job_posts_limit, false)}
          {field('cvs', t('عدد الـ CVs اللي تتفتح'), p?.cv_limit, false)}
        </div>
        <label className="check">
          <input type="checkbox" name="active" defaultChecked={p?.active ?? true} />
          <span>{t('متاحة تتحط لشركات')}</span>
        </label>
        <button className="button" type="submit">
          {p ? t('احفظ التعديل') : t('اعمل الباقة')}
        </button>
      </form>
    );
  };

  return (
    <main className="stitch adm-page">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('الباقات')}</h1>
      <p className="font-body text-body-md text-light-on-surface-variant">
        {t('سيب خانة الإعلانات أو الـ CVs فاضية لو مفيش حد. التعديل بيسري على الشركات اللي على الباقة.')}
      </p>
      <Outcome sp={sp} done={t('اتسجل.')} />
      {!plans ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الباقات دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <ul className="plan-list" aria-label={t('الباقات')}>
          {plans.map((p) => (
            <li key={p.code}>
              <div className="plan-line">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  <bdi>{t(p.name_ar)}</bdi>
                </h2>
                {p.active ? null : <Chip tone="neutral">{t('موقوفة')}</Chip>}
                <p className="font-title text-title-md text-light-on-surface">{t('{n} جنيه', { n: numberLabel(p.price_egp, loc) })}</p>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {[
                  t('المدة: {n} يوم', { n: numberLabel(p.duration_days, loc) }),
                  t('إعلانات: {n}', { n: limit(p.job_posts_limit) }),
                  t('CVs: {n}', { n: limit(p.cv_limit) }),
                  t('شركات عليها: {n}', { n: numberLabel(p.companies, loc) }),
                ].join(' • ')}
              </p>
              {edits ? (
                <details className="admin-fold">
                  <summary className="button secondary cursor-pointer">{t('تعديل')}</summary>
                  {form(p)}
                </details>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {edits ? (
        <section aria-labelledby="new-plan" className="adm-section">
          <h2 id="new-plan" className="font-title text-title-lg text-light-on-surface">
            {t('باقة جديدة')}
          </h2>
          {form(null)}
        </section>
      ) : null}
    </main>
  );
}
