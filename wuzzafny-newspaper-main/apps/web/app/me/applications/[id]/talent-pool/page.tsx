import Link from 'next/link';
import { ApiError } from '../../../../../lib/api';
import { unwrapForPage } from '../../../../../lib/candidate';
import { requireAccessToken } from '../../../../../lib/session';
import { getPoolOffer } from '../../../../../lib/talent';
import { joinPoolAction } from './actions';
import { getLangAndT } from '../../../../../lib/i18n/server';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بنك المواهب — وظفني'), robots: { index: false, follow: false } };
}

export default async function JoinPool({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { t } = await getLangAndT();
  const { id } = await params;
  const sp = await searchParams;
  const here = `/me/applications/${encodeURIComponent(id)}/talent-pool`;
  const token = await requireAccessToken(here);
  let offer: { granted: boolean; text_version: string | null; body_ar: string | null } | null = null;
  try {
    offer = unwrapForPage(await getPoolOffer(id, token), here);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
  }
  return (
    <main className="card-page">
      <p className="crumb">
        <Link href="/me/applications">{t('← طلباتي')}</Link>
      </p>
      <h1>{t('بنك مواهب الشركة')}</h1>
      {sp.problem ? (
        <p className="error" role="alert">
          {sp.problem === 'agree' ? t('علّم على الموافقة الأول.') : t('مقدرناش نسجّل موافقتك. جرّب تاني.')}
        </p>
      ) : null}
      {!offer || (!offer.granted && !offer.text_version) ? (
        <p className="error" role="alert">
          {t('الموافقة دي مش متاحة دلوقتي.')}
        </p>
      ) : offer.granted ? (
        <>
          <p className="notice" role="status">
            {t('إنت موافق إن الشركة دي تحتفظ بملفك.')}
          </p>
          <p className="crumb">
            <Link href="/me/privacy">{t('اسحب الموافقة من «موافقاتي»')}</Link>
          </p>
        </>
      ) : (
        <form action={joinPoolAction} className="form">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="version" value={offer.text_version ?? ''} />
          <p className="prose">{offer.body_ar}</p>
          <label className="check">
            <input type="checkbox" name="agree" />
            <span>{t('أيوه، موافق')}</span>
          </label>
          <p className="hint">{t('دي موافقة اختيارية، ورفضها ما بيأثرش على طلبك.')}</p>
          <button className="button" type="submit">
            {t('سجّل موافقتي')}
          </button>
        </form>
      )}
    </main>
  );
}
