import type { Tx } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { ProfileRepository, type FactRow, type ProfileRow } from './profile.repository.js';
import {
  EducationValue,
  ExperienceValue,
  OtherValue,
  SkillValue,
  type FactAction,
  type FactCreate,
  type ProfileUpdate,
} from './profile.schemas.js';

const iso = (v: Date | string | null): string | null => (v === null ? null : new Date(v).toISOString());
const CONFIRMED = new Set(['candidate_confirmed', 'candidate_corrected', 'verified']);

/**
 * Completeness: the five profile fields plus at least one work experience the candidate has confirmed (or a person verified), as a
 * percentage. It drives the "complete your profile" prompt; it is never shown to companies.
 */
function completeness(p: ProfileRow, facts: FactRow[]): number {
  const parts = [p.full_name, p.city, p.area, p.job_search_status, p.email].map((v) => v !== null && v !== '');
  parts.push(facts.some((f) => f.fact_type === 'experience' && CONFIRMED.has(f.status)));
  return Math.round((parts.filter(Boolean).length / parts.length) * 100);
}

/** The candidate's own profile and facts (docs/phase-3/BATCH-9-PILOT-OPERATIONS.md). */
export class ProfileService {
  constructor(private readonly repo: ProfileRepository) {}

  static for(tx: Tx): ProfileService {
    return new ProfileService(new ProfileRepository(tx));
  }

  async get() {
    const p = await this.repo.profile();
    const facts = await this.repo.facts();
    return {
      id: p.id,
      full_name: p.full_name,
      phone_e164: p.phone_e164,
      phone_verified_at: iso(p.phone_verified_at),
      city: p.city,
      area: p.area,
      email: p.email,
      job_search_status: p.job_search_status,
      data_updated_at: iso(p.data_updated_at),
      needs_refresh: p.needs_refresh,
      completeness_pct: completeness(p, facts),
      facts,
    };
  }

  async update(u: ProfileUpdate) {
    await this.repo.update(u);
    return this.get();
  }

  async addFact(a: FactCreate): Promise<FactRow> {
    const out =
      a.fact_type === 'experience'
        ? await this.repo.insertExperience(a.value, a.value.from)
        : a.fact_type === 'skill'
          ? await this.repo.insertSimpleFact('skill', a.value, null)
          : a.fact_type === 'education'
            ? await this.repo.insertSimpleFact('education', a.value, a.value.year)
            : await this.repo.insertSimpleFact('other', a.value, null, a.value.kind);
    await this.repo.touch();
    return out;
  }

  /**
   * confirm: the candidate says the fact is right. correct: a new value (and no longer counts as verified by anyone).
   * delete: always allowed (it is their data). A fact a person verified cannot be corrected here: the candidate asks support.
   */
  async factAction(id: string, a: FactAction): Promise<FactRow> {
    const f = await this.repo.fact(id);
    let out: FactRow;
    if (a.action === 'delete') out = await this.repo.deleteFact(id);
    else if (f.status === 'verified') {
      if (a.action === 'correct') throw fail('fact_change_not_allowed');
      out = f; // confirming a verified fact changes nothing
    } else if (a.action === 'confirm') out = await this.repo.setFact(id, 'candidate_confirmed', null);
    else {
      let value = a.value!;
      if (f.fact_type === 'experience') {
        const parsed = ExperienceValue.safeParse(value);
        if (!parsed.success) throw fail('invalid_experience');
        value = parsed.data;
      } else if (f.fact_type === 'skill' || f.fact_type === 'education') {
        const parsed = (f.fact_type === 'skill' ? SkillValue : EducationValue).safeParse(value);
        if (!parsed.success) throw fail('invalid_fact');
        value = parsed.data;
      } else if (f.fact_type === 'other') {
        const parsed = OtherValue.safeParse(value);
        if (!parsed.success) throw fail('invalid_fact');
        value = parsed.data;
      }
      out = await this.repo.setFact(id, 'candidate_corrected', value);
    }
    await this.repo.touch();
    return out;
  }
}
