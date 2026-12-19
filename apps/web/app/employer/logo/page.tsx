import { getMyLogo, loadForPage } from '../../../lib/company';
import { Flash, Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';
import { removeLogoAction } from './actions';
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
  const sp = await searchParams;
  // A new address on every render: the browser otherwise keeps showing the picture it already has after an upload.
  const shown = Date.now();
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{t('شعار الشركة')}</h1>
      <Flash sp={sp} done={{ removed: t('شلنا الشعار.') }} />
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
                <p className="status">{logo.verified ? t('ظاهر للناس على وظايفك.') : t('هيظهر للناس لما الشركة تتوثّق.')}</p>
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
                {logo.has_logo ? t('غيّر الشعار') : t('ارفع شعار')}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {t('صورة مربعة وواضحة أحسن حاجة. صاحب الشركة بس هو اللي يقدر يغيّره.')}
              </p>
              <LogoForm />
            </section>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant">{t('صاحب الشركة بس هو اللي يقدر يرفع الشعار أو يغيّره.')}</p>
          )}
        </>
      )}
    </main>
  );
}
