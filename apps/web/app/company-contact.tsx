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

/** The company's address and map, as given by the company. Phone and email are not shown to applicants. */
export function CompanyContact({ contact, t }: { contact: PublicContact | null | undefined; t: (k: string) => string }) {
  if (!contact) return null;
  const { address, lat, lng } = contact;
  const hasMap = lat != null && lng != null;
  if (!address && !hasMap) return null;
  const Row = ({ icon, label, dir, children }: { icon: IconName; label: string; dir: 'rtl' | 'ltr'; children: ReactNode }) => (
    <div className="jd-box">
      <span className="jd-ico">
        <Icon name={icon} />
      </span>
      <div className="jd-text" dir={dir}>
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
        <h2 id="contact">{t('عنوان الشركة')}</h2>
      </div>
      <dl className="jc-grid">
        {address ? (
          <Row icon="pin" label={t('العنوان')} dir={/[\u0600-\u06FF]/.test(address) ? 'rtl' : 'ltr'}>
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
