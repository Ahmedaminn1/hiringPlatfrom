import { getMyContact, loadForPage } from '../../../lib/company';
import { Unavailable } from '../../../lib/page-state';
import { requireStaffToken } from '../../../lib/staff-session';
import { getLangAndT } from '../../../lib/i18n/server';
import { ContactForm } from './contact-form';

export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const { t } = await getLangAndT();
  return { title: t('بيانات الشركة والموقع — وظفني') };
}

export default async function ContactPage() {
  const { t } = await getLangAndT();
  const here = '/employer/contact';
  const token = await requireStaffToken(here);
  const { data: c, forbidden } = await loadForPage(getMyContact(token), here);
  return (
    <main className="stitch flex flex-col gap-gutter-lg py-8">
      <h1 className="area-band font-headline text-headline-lg text-light-on-surface">{t('بيانات الشركة والموقع')}</h1>
      {!c ? (
        <Unavailable here={here} forbidden={forbidden} what={t('بيانات الشركة')} />
      ) : (
        <>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t(
              'نبذة الشركة والمزايا والموبايل والإيميل والعنوان والخريطة بيظهروا للناس على إعلانات وظايفك وصفحة شركتك. الوظايف السرية مابتظهرش فيها أي بيانات.',
            )}
          </p>
          {c.can_edit ? (
            <section className="panel">
              <ContactForm
                phone={c.phone}
                email={c.email}
                address={c.address}
                lat={c.lat}
                lng={c.lng}
                about={c.about}
                city={c.city}
                benefits={c.benefits}
                website={c.website}
                founded_year={c.founded_year}
                size_band={c.size_band}
                industry={c.industry}
              />
            </section>
          ) : (
            <section className="panel">
              <dl className="facts-list">
                {c.phone ? (
                  <div>
                    <dt>{t('موبايل الشركة')}</dt>
                    <dd>
                      <bdi dir="ltr">{c.phone}</bdi>
                    </dd>
                  </div>
                ) : null}
                {c.email ? (
                  <div>
                    <dt>{t('إيميل الشركة')}</dt>
                    <dd>
                      <bdi dir="ltr">{c.email}</bdi>
                    </dd>
                  </div>
                ) : null}
                {c.address ? (
                  <div>
                    <dt>{t('عنوان الشركة')}</dt>
                    <dd>{c.address}</dd>
                  </div>
                ) : null}
              </dl>
              <p className="font-body text-body-md text-light-on-surface-variant">{t('صاحب الشركة بس هو اللي يقدر يغير البيانات دي.')}</p>
            </section>
          )}
        </>
      )}
    </main>
  );
}
