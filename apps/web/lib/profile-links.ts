import type { Fact } from './profile';

// Links a candidate shows on the profile and the CV (LinkedIn, GitHub, a portfolio). Stored as "other" facts: {kind:'link', site, url}.

export const LINK_SITES: Record<string, string> = {
  linkedin: 'لينكدإن',
  github: 'GitHub',
  portfolio: 'موقع شخصي أو معرض أعمال',
  behance: 'Behance',
  facebook: 'فيسبوك',
  instagram: 'إنستجرام',
  youtube: 'يوتيوب',
  x: 'X (تويتر)',
  dribbble: 'Dribbble',
  other: 'لينك تاني',
};

/** Choices the API has no kind of its own for: saved as "other" and named again from the address. */
const BY_ADDRESS: Record<string, string[]> = {
  facebook: ['facebook.com', 'fb.com'],
  instagram: ['instagram.com'],
  youtube: ['youtube.com', 'youtu.be'],
  x: ['x.com', 'twitter.com'],
  dribbble: ['dribbble.com'],
};

const isOn = (url: string, hosts: string[]) => {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return hosts.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
};

/** The name to show a stored link under. */
export function siteOf(site: string, url: string): string {
  if (site !== 'other') return site in LINK_SITES ? site : 'other';
  return Object.keys(BY_ADDRESS).find((k) => isOn(url, BY_ADDRESS[k]!)) ?? 'other';
}

/** The kind to send the API for a choice, or null when the address is not on the site chosen. */
export function apiSite(site: string, url: string): string | null {
  const hosts = BY_ADDRESS[site];
  if (!hosts) return site;
  return isOn(url, hosts) ? 'other' : null;
}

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
      const site = siteOf(typeof f.value.site === 'string' ? f.value.site : 'other', url);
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
