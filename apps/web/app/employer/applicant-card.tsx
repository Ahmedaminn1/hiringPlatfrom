import { SiteLogo } from '../site-logo';
import { LINK_SITES, siteOf } from '../../lib/profile-links';
import { getLangAndT } from '../../lib/i18n/server';
import type { ApplicantRow } from '../../lib/company';

/** The round picture of an applicant: the photo from the shortlist on, the first letter before that. */
export function ApplicantAvatar({
  a,
  size = 48,
}: {
  a: Pick<ApplicantRow, 'application_id' | 'candidate_display_name' | 'card'>;
  size?: number;
}) {
  if (a.card?.has_photo)
    return (
      <img
        className="avatar rounded-full object-cover shrink-0"
        src={`/employer/applications/${a.application_id}/photo`}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
      />
    );
  return (
    <span
      className="avatar rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center font-headline text-title-md shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {a.candidate_display_name.trim().charAt(0)}
    </span>
  );
}

/** Under the name in the applicants list: latest job, degree, a few skills and the links the applicant added. */
export async function ApplicantCardInfo({ card }: { card: ApplicantRow['card'] }) {
  const { t } = await getLangAndT();
  if (!card) return null;
  const { headline, education, skills, links } = card;
  if (!headline && !education && skills.length === 0 && links.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      {headline ? (
        <p className="font-body text-body-md text-light-on-surface">
          <span dir="auto" className="font-label">
            {headline.title}
          </span>
          {headline.company ? <span className="text-light-on-surface-variant"> · {headline.company}</span> : null}
        </p>
      ) : null}
      {education ? (
        <p className="font-body text-body-md text-light-on-surface-variant">
          {education.degree} · {education.school}
          {education.year ? <span className="tabular-nums"> · {education.year}</span> : null}
        </p>
      ) : null}
      {skills.length > 0 || links.length > 0 ? (
        <ul className="flex flex-wrap items-center gap-1.5">
          {skills.map((s) => (
            <li
              key={s}
              className="px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant"
              dir="auto"
            >
              {s}
            </li>
          ))}
          {links.map((l) => (
            <li key={l.url}>
              <a
                className="inline-flex items-center gap-1.5 min-h-[44px] font-label text-label-sm text-light-primary hover:underline"
                href={l.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
              >
                <SiteLogo url={l.url} size={16} />
                {t(LINK_SITES[siteOf(l.site, l.url)] ?? '')}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
