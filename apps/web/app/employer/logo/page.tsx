import { getMyCover, getMyLogo, loadForPage } from '../../../lib/company';
import { Flash, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';
import { removeCoverAction, removeLogoAction } from './actions';
import { CoverForm } from './cover-form';
import { LogoForm } from './logo-form';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('شعار الشركة — وظفني') };
}

export default async function LogoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { t } = await getLangAndT();
  const here = '/employer/logo';
  const token = await requireStaffToken(here);
  const { data: logo, forbidden } = await loadForPage(getMyLogo(token), here);
  const cover = logo ? (await loadForPage(getMyCover(token), here)).data : null;
  const sp = await searchParams;
  // A new address on every render: the browser otherwise keeps showing the picture it already has after an upload.
  const shown = Date.now();
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('الشعار والغلاف')}</h1>
      <Flash sp={sp} done={{ removed: t('شلنا الشعار.'), cover_removed: t('شلنا الغلاف.') }} />
      {!logo ? (
        <Unavailable here={here} forbidden={forbidden} what={t('الشعار')} />
      ) : (
        <>
          <p className="font-body text-body-md text-light-on-surface-variant">{t('الشعار بيظهر على إعلانات وظايفك وصفحة الوظيفة.')}</p>
          <section className="panel logo-panel" aria-labelledby="logo-now">
            <h2 id="logo-now" className="font-title text-title-lg text-light-on-surface">
              {t('الشعار الحالي')}
            </h2>
            {logo.has_logo ? (
              <>
                <img className="logo-preview" src={`/employer/logo/file?v=${shown}`} alt={t('شعار الشركة')} width={96} height={96} />
                <p className="status">{logo.verified ? t('ظاهر للناس على وظايفك.') : t('هيظهر للناس لما الشركة تتوثق.')}</p>
                {logo.can_edit ? (
                  <form action={removeLogoAction}>
                    <button className="button secondary" type="submit">
                      {t('شيل الشعار')}
                    </button>
                  </form>
                ) : null}
              </>
            ) : (
              <p>{t('لسه مفيش شعار.')}</p>
            )}
          </section>
          {logo.can_edit ? (
            <section className="panel" aria-labelledby="logo-up">
              <h2 id="logo-up" className="font-title text-title-lg text-light-on-surface">
                {logo.has_logo ? t('غير الشعار') : t('ارفع شعار')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('صورة مربعة وواضحة أحسن حاجة. صاحب الشركة بس هو اللي يقدر يغيره.')}
              </p>
              <LogoForm />
            </section>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant">{t('صاحب الشركة بس هو اللي يقدر يرفع الشعار أو يغيره.')}</p>
          )}
          {cover ? (
            <section className="panel" aria-labelledby="cover-now">
              <h2 id="cover-now" className="font-title text-title-lg text-light-on-surface">
                {t('غلاف صفحة الشركة')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('صورة عريضة بتظهر فوق صفحة شركتك. بتظهر للناس لما الشركة تتوثق.')}
              </p>
              {cover.has_cover ? (
                <>
                  <img className="cover-preview" src={`/employer/logo/cover?v=${shown}`} alt={t('غلاف الشركة')} />
                  {cover.can_edit ? (
                    <form action={removeCoverAction}>
                      <button className="button secondary" type="submit">
                        {t('شيل الغلاف')}
                      </button>
                    </form>
                  ) : null}
                </>
              ) : (
                <p>{t('لسه مفيش غلاف.')}</p>
              )}
              {cover.can_edit ? <CoverForm /> : null}
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}
