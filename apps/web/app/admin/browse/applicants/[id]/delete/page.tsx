import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApplicantProfile } from '../../../../../../lib/admin';
import { loadForAdmin } from '../../../../../../lib/admin-page';
import { jobsLabel } from '../../../../../../lib/labels';
import { getLangAndT } from '../../../../../../lib/i18n/server';
import { Outcome } from '../../../../outcome';
import { deleteApplicantAction } from '../../../actions';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('مسح متقدم — وظفني'), robots: { index: false, follow: false } };
}

const BACK = '/admin/browse/applicants';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function DeleteApplicant({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const loc = await getLangAndT();
  const { t } = loc;
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();
  const data = await loadForAdmin(`${BACK}/${id}/delete`, (tk) => getApplicantProfile(id, tk));
  return (
    <main className="stitch adm-page adm-delete">
      <p>
        <Link href={BACK} className="font-label text-label-lg adm-link">
          {t('كل المتقدمين')}
        </Link>
      </p>
      {!data ? (
        <p className="error" role="alert">
          {t('مقدرناش نحمل البروفايل دلوقتي. جرب تاني.')}
        </p>
      ) : (
        <>
          <h1 className="font-headline text-headline-lg text-light-on-surface">{t('مسح {name}', { name: data.candidate.full_name })}</h1>
          <Outcome sp={sp} done="" />
          <p>{t('المسح نهائي ومفيش رجوع فيه. هيتمسح من قاعدة البيانات:')}</p>
          <ul>
            <li>{t('الحساب ورقم التليفون والإيميل')}</li>
            <li>{t('البروفايل والسيرة الذاتية والملفات')}</li>
            <li>{t('سجل التعيين ومستنداته لو اتعين في شركة')}</li>
            <li>
              {t('طلبات التقديم عند كل الشركات')}: {data.applications.length ? jobsLabel(data.applications.length, loc) : t('مفيش')}
            </li>
          </ul>
          <form action={deleteApplicantAction} className="adm-delete-actions">
            <input type="hidden" name="id" value={data.candidate.id} />
            <button type="submit" className="button adm-delete-button">
              {t('امسح المتقدم نهائي')}
            </button>
            <Link href={BACK} className="button secondary">
              {t('إلغاء')}
            </Link>
          </form>
        </>
      )}
    </main>
  );
}
