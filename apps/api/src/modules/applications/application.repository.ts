import { BaseRepository } from '../../db/base-repository.js';
import type { PublicJobColumns } from '../../shared/presenters.js';
import { itemHash, type ApplyItem } from './schemas.js';

export interface ApplyOutcome {
  outcome: string;
  application_id: string | null;
  replayed: boolean;
  reason: string | null;
  problem_ids: string[] | null;
  /** For profile_incomplete: which parts of the profile are still empty. */
  missing?: string[];
}

export interface MyApplicationRow extends PublicJobColumns {
  application_id: string;
  status: string;
  submitted_at: Date | string | null;
  job_id: string;
}

export interface Quota {
  used: number;
  weekly_limit: number;
  resets_at: Date | string | null;
}

/**
 * The candidate's side of applications. The candidate always comes from the session (app.current_candidate()). Every rule
 * of applying (answers checked against that job only, idempotency, the weekly quota under a per-candidate lock, consent
 * versions) lives in app.apply_to_job (migration 019) and app.submit_application (013, 014).
 */
export class ApplicationRepository extends BaseRepository {
  applyForm(jobId: string): Promise<unknown> {
    return this.scalar<unknown>('SELECT app.apply_form($1) AS v', [jobId]);
  }

  /** A candidate with no CV cannot apply: the platform asks for it before the first application. */
  async hasCv(): Promise<boolean> {
    return this.scalar<boolean>(
      `SELECT EXISTS (SELECT 1 FROM app.candidate_files WHERE candidate_id = app.current_candidate() AND kind = 'cv') AS v`,
    );
  }

  /** What the profile still lacks before a first application: the name, the city, and one skill or confirmed experience. */
  async missingProfile(): Promise<string[]> {
    const r = await this.one<{ name: boolean; city: boolean; work: boolean }>(
      `SELECT coalesce(trim(c.full_name), '') <> '' AS name, coalesce(trim(c.city), '') <> '' AS city,
              EXISTS (SELECT 1 FROM app.profile_facts f WHERE f.candidate_id = c.id
                        AND f.fact_type IN ('skill', 'experience')
                        AND f.status IN ('candidate_confirmed', 'candidate_corrected', 'verified')) AS work
         FROM app.candidates c WHERE c.id = app.current_candidate()`,
    );
    return [!r.name ? 'name' : '', !r.city ? 'city' : '', !r.work ? 'skills_or_experience' : ''].filter(Boolean);
  }

  async apply(item: ApplyItem): Promise<ApplyOutcome> {
    if (!(await this.hasCv()))
      return { outcome: 'rejected', application_id: null, replayed: false, reason: 'cv_required', problem_ids: null };
    const missing = await this.missingProfile();
    if (missing.length)
      return { outcome: 'rejected', application_id: null, replayed: false, reason: 'profile_incomplete', problem_ids: null, missing };
    return this.applyChecked(item);
  }

  private applyChecked(item: ApplyItem): Promise<ApplyOutcome> {
    return this.one<ApplyOutcome>(
      `SELECT outcome, application_id, replayed, reason, problem_ids::text[] AS problem_ids
         FROM app.apply_to_job($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::app.apply_method, $9)`,
      [
        item.idempotency_key,
        itemHash(item),
        item.job_id,
        item.consent.text_version,
        item.consent.policy_version,
        JSON.stringify(item.answers),
        JSON.stringify(item.requirement_answers),
        item.method,
        item.tracking?.application_source ?? 'direct',
      ],
      'internal_error',
    );
  }

  /** Which of these jobs show a company logo (listed, verified company, not confidential). */
  async logoJobs(ids: string[]): Promise<Set<string>> {
    if (ids.length === 0) return new Set();
    const rows = await this.many<{ job_id: string }>('SELECT job_id FROM app.public_job_logos($1::uuid[])', [ids]);
    return new Set(rows.map((r) => r.job_id));
  }

  /** All the candidate's applications, or one when `id` is given. */
  mine(id: string | null = null): Promise<MyApplicationRow[]> {
    return this.many<MyApplicationRow>(
      `SELECT application_id, status::text AS status, submitted_at, job_id, slug, category::text AS category, title, description, city, area,
              employment_type::text AS employment_type, workplace::text AS workplace, work_days::int[] AS work_days,
              to_char(start_time, 'HH24:MI') AS start_time, to_char(end_time, 'HH24:MI') AS end_time, shift::text AS shift,
              weekly_hours::float8 AS weekly_hours, salary_min::float8 AS salary_min, salary_max::float8 AS salary_max,
              salary_basis::text AS salary_basis, company_name, industry, published_at, expires_at, avg_response_days::float8 AS avg_response_days
         FROM app.my_applications()
        WHERE ($1::uuid IS NULL OR application_id = $1::uuid)`,
      [id],
    );
  }

  /** The candidate's applications a company moved since the candidate last opened the list. */
  async newsIds(): Promise<Set<string>> {
    const rows = await this.many<{ id: string }>('SELECT app.my_status_news_ids() AS id');
    return new Set(rows.map((r) => r.id));
  }

  withdraw(id: string): Promise<void> {
    return this.exec('SELECT app.withdraw_my_application($1)', [id]);
  }

  async quota(): Promise<Quota> {
    return (
      (await this.maybeOne<Quota>('SELECT used, weekly_limit, resets_at FROM app.my_application_quota()')) ?? {
        used: 0,
        weekly_limit: 0,
        resets_at: null,
      }
    );
  }
}
