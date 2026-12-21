import type { Fact } from './profile';

// Links a candidate shows on the profile and the CV (LinkedIn, GitHub, a portfolio). Stored as "other" facts: {kind:'link', site, url}.

export const LINK_SITES: Record<string, string> = {
  linkedin: 'لينكدإن',
  github: 'GitHub',
  portfolio: 'موقع شخصي أو معرض أعمال',
  behance: 'Behance',
  other: 'لينك تاني',
};

export interface ProfileLink {
  id: string;
  site: string;
  url: string;
  /** "linkedin.com/in/name": what is printed on a paper CV, where nobody can click. */
  text: string;
}

const usable = (f: Fact) => ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status);

export function shortUrl(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, '')}${u.pathname.replace(/\/$/, '')}`;
  } catch {
    return url;
  }
}

/** The link facts of a profile. Only https links are ever returned, whatever the data holds. */
export function linksOf(facts: { id: string; fact_type: string; value: Record<string, unknown>; status?: string }[]): ProfileLink[] {
  return facts
    .filter((f) => f.fact_type === 'other' && f.value.kind === 'link' && (f.status === undefined || usable(f as Fact)))
    .flatMap((f) => {
      const url = typeof f.value.url === 'string' ? f.value.url : '';
      const site = typeof f.value.site === 'string' && f.value.site in LINK_SITES ? f.value.site : 'other';
      return url.startsWith('https://') ? [{ id: f.id, site, url, text: shortUrl(url) }] : [];
    });
}

/** What a person types: "github.com/me" and "https://github.com/me" are both fine. Empty when it is not usable. */
export function normalizeLink(raw: string): string {
  const v = raw.trim();
  if (!v || /\s/.test(v)) return '';
  // http and no scheme both become https: the link is only ever stored and opened over https.
  const withScheme = /^http:\/\//i.test(v) ? v.replace(/^http:/i, 'https:') : /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`;
  return withScheme.length <= 300 ? withScheme : '';
}
