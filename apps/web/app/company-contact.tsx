import { MapView } from './map-view';

export interface PublicContact {
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
}

/** The company's phone, email, address and map, as given by the company. Shows nothing when there is nothing to show. */
export function CompanyContact({ contact, t }: { contact: PublicContact | null | undefined; t: (k: string) => string }) {
  if (!contact) return null;
  const { phone, email, address, lat, lng } = contact;
  const hasMap = lat != null && lng != null;
  if (!phone && !email && !address && !hasMap) return null;
  return (
    <section className="panel" aria-labelledby="contact">
      <h2 id="contact">{t('تواصل مع الشركة')}</h2>
      <dl className="facts-list">
        {phone ? (
          <div>
            <dt>{t('الموبايل')}</dt>
            <dd dir="ltr">
              <a href={`tel:${phone.replace(/[^+0-9]/g, '')}`}>{phone}</a>
            </dd>
          </div>
        ) : null}
        {email ? (
          <div>
            <dt>{t('الإيميل')}</dt>
            <dd dir="ltr">
              <a href={`mailto:${email}`}>{email}</a>
            </dd>
          </div>
        ) : null}
        {address ? (
          <div>
            <dt>{t('العنوان')}</dt>
            <dd>{address}</dd>
          </div>
        ) : null}
      </dl>
      {hasMap ? (
        <>
          <MapView lat={lat} lng={lng} label={t('موقع الشركة على الخريطة')} />
          <p>
            <a
              className="button secondary"
              href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('افتح الخريطة')}
            </a>
          </p>
        </>
      ) : null}
    </section>
  );
}
