import type { Fact } from './profile';
import { shortUrl } from './profile-links';

// Projects a candidate built, kept as "other" facts: {kind:'project', name, description?, url?}.

export interface ProfileProject {
  id: string;
  name: string;
  description: string;
  url: string | null;
  /** "github.com/me/shop": what a paper CV prints, where nobody can click. */
  text: string | null;
}

const usable = (f: { status?: string }) =>
  f.status === undefined || ['candidate_confirmed', 'candidate_corrected', 'verified'].includes(f.status);

export const isProject = (f: { fact_type: string; value: Record<string, unknown> }) =>
  f.fact_type === 'other' && f.value.kind === 'project';

/** The project facts of a profile. Only an https link is ever returned, whatever the data holds. */
export function projectsOf(facts: { id: string; fact_type: string; value: Record<string, unknown>; status?: string }[]): ProfileProject[] {
  return facts
    .filter((f) => isProject(f) && usable(f))
    .flatMap((f) => {
      const name = typeof f.value.name === 'string' ? f.value.name : '';
      if (!name) return [];
      const raw = typeof f.value.url === 'string' ? f.value.url : '';
      const url = raw.startsWith('https://') ? raw : null;
      return [
        {
          id: f.id,
          name,
          description: typeof f.value.description === 'string' ? f.value.description : '',
          url,
          text: url ? shortUrl(url) : null,
        },
      ];
    });
}
