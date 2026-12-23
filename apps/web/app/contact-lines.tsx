import { Icon } from './icons';

export interface Contact {
  phone_e164: string;
  email: string | null;
}

/** An applicant's phone and email, as the admin and the company see them. */
export function ContactLines({ contact, t, compact }: { contact: Contact; t: (k: string) => string; compact?: boolean }) {
  return (
    <ul className={compact ? 'adm-contact compact' : 'adm-contact'}>
      <li>
        <Icon name="phone" />
        <span>
          <small>{t('رقم الموبايل')}</small>
          <a dir="ltr" href={`tel:${contact.phone_e164}`}>
            {contact.phone_e164}
          </a>
        </span>
      </li>
      <li>
        <Icon name="mail" />
        <span>
          <small>{t('الإيميل')}</small>
          {contact.email ? (
            <a dir="ltr" href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
          ) : (
            <em>{t('ما كتبش إيميل')}</em>
          )}
        </span>
      </li>
    </ul>
  );
}
