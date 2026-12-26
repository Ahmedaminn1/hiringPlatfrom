import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminCompanies } from '../../../../../../lib/admin';
import { loadForAdmin } from '../../../../../../lib/admin-page';
import { applicantsLabel, jobsLabel, SUBSCRIPTION_LABELS } from '../../../../../../lib/labels';
import { getLangAndT } from '../../../../../../lib/i18n/server';
import { Outcome } from '../../../../outcome';
import { deleteCompanyAction } from '../../../actions';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('مسح شركة — وظفني'), robots: { index: false, follow: false } };
}

const BACK = '/admin/browse/companies';

export default async function DeleteCompany({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const all = await loadForAdmin(`${BACK}/${id}/delete`, getAdminCompanies);
  const company = all?.find((c) => c.id === id);
  if (all && !company) notFound();
  return (
    <main className="stitch adm-page adm-delete">
      <p>
        <Link href={BACK} className="font-label text-label-lg adm-link">
          {t('كل الشركات')}
        </Link>
      </p>
      {!company ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل الشركات دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('مسح {name}', { name: company.name })}</h1>
          <Outcome sp={sp} done="" />
          <p>{t('المسح نهائي ومفيش رجوع فيه. هيتمسح من قاعدة البيانات:')}</p>
          <ul>
            <li>
              {t('الوظايف')}: {company.jobs_count ? jobsLabel(company.jobs_count, loc) : t('مفيش')}
            </li>
            <li>
              {t('طلبات التقديم على الوظايف دي')}: {company.applicants_count ? applicantsLabel(company.applicants_count, loc) : t('مفيش')}
            </li>
            <li>{t('حسابات موظفي الشركة ومستنداتها')}</li>
            <li>
              {t('الاشتراك وسجل المدفوعات')}
              {company.subscription_status
                ? ` (${t(SUBSCRIPTION_LABELS[company.subscription_status] ?? company.subscription_status)})`
                : ''}
            </li>
          </ul>
          <p>{t('حسابات المتقدمين نفسهم مش هتتمسح. لو عايز توقف الشركة بس، استخدم «أوقف الشركة» من صفحتها.')}</p>
          <form action={deleteCompanyAction} className="form">
            <input type="hidden" name="id" value={company.id} />
            <label htmlFor="name">
              {t('اكتب اسم الشركة للتأكيد:')} <bdi>{company.name}</bdi>
            </label>
            <input id="name" name="name" required maxLength={200} autoComplete="off" dir="auto" />
            <div className="adm-delete-actions">
              <button type="submit" className="button adm-delete-button">
                {t('امسح الشركة نهائي')}
              </button>
              <Link href={BACK} className="button secondary">
                {t('إلغاء')}
              </Link>
            </div>
          </form>
        </>
      )}
    </main>
  );
}
