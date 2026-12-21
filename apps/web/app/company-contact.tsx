import type { ReactNode } from 'react';
import { Icon, type IconName } from './icons';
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
  const Row = ({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) => (
    <div className="jd-box">
      <span className="jd-ico">
        <Icon name={icon} />
      </span>
      <div className="jd-text">
        <dt>{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
  return (
    <section className="jc" aria-labelledby="contact">
      <div className="jc-title">
        <span className="jd-ico">
          <Icon name="building" />
        </span>
        <h2 id="contact">{t('تواصل مع الشركة')}</h2>
      </div>
      <dl className="jc-grid">
        {phone ? (
          <Row icon="phone" label={t('الموبايل')}>
            <a dir="ltr" href={`tel:${phone.replace(/[^+0-9]/g, '')}`}>
              {phone}
            </a>
          </Row>
        ) : null}
        {email ? (
          <Row icon="mail" label={t('الإيميل')}>
            <a dir="ltr" href={`mailto:${email}`}>
              {email}
            </a>
          </Row>
        ) : null}
        {address ? (
          <Row icon="pin" label={t('العنوان')}>
            {address}
          </Row>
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
