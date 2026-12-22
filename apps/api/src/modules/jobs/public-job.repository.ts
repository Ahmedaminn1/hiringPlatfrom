import { BaseRepository } from '../../db/base-repository.js';
import type { Cursor } from '../../shared/cursor.js';
import type { PublicJobColumns } from '../../shared/presenters.js';

export interface PublicJobRow extends PublicJobColumns {
  id: string;
  cursor_ts: string;
}

/** q, category, city, employment_type, workplace, posted days, minimum salary, who the job is for: each null when not filtered. */
export type PublicJobFilters = [
  string | null,
  string | null,
  string | null,
  string | null,
  string | null,
  number | null,
  number | null,
  string | null,
];

// translate() drops the characters of "from" that have no partner in "to": the diacritics and the stretching stroke.
const SPELLING = { from: 'أإآىة\u0640\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652', to: 'ااايه' };
const SEPARATORS = '[[:space:]!"&\'()*,./:;<=>?@\\[\\]^`{|}~\\\\$-]+|[،؛؟«»“”…–—]+';
const PREFIXES = ['', 'ال', 'وال', 'بال', 'لل', 'و'];

/**
 * Reads only through app.public_job_list(), which already hides unpublished, expired and inactive-company jobs, the salary when
 * the company hid it and the company name of a confidential job. Runs with no caller context. The filter conditions are
 * written out in each query on purpose: SQL is never assembled from pieces (lint rule).
 */
export class PublicJobRepository extends BaseRepository {
  /** Newest first, or best match first when searching; the last job of a page is where the next one starts. */
  async page(filters: PublicJobFilters, after: Cursor | null, limit: number): Promise<PublicJobRow[]> {
    const [q, ...rest] = filters;
    return this.many<PublicJobRow>(
      `SELECT id, slug, title, description, category::text AS category, city, area, employment_type::text AS employment_type,
              workplace::text AS workplace, work_days::int[] AS work_days, to_char(start_time, 'HH24:MI') AS start_time,
              to_char(end_time, 'HH24:MI') AS end_time, shift::text AS shift, weekly_hours::float8 AS weekly_hours,
              salary_min::float8 AS salary_min, salary_max::float8 AS salary_max, salary_basis::text AS salary_basis,
              company_name, industry, published_at, expires_at, avg_response_days::float8 AS avg_response_days,
              published_at::text AS cursor_ts
         FROM app.public_job_list()
        WHERE ($1::uuid[] IS NULL OR id = ANY($1::uuid[]))
          AND ($2::text IS NULL OR category::text = $2)
          AND ($3::text IS NULL OR city = $3)
          AND ($4::text IS NULL OR employment_type::text = $4)
          AND ($5::text IS NULL OR workplace::text = $5)
          AND ($6::int IS NULL OR published_at > now() - make_interval(days => $6::int))
          AND ($7::numeric IS NULL OR coalesce(salary_max, salary_min) >= $7::numeric)
          AND ($8::text IS NULL OR id IN (SELECT g.job_id FROM app.public_job_genders(ARRAY(SELECT l.id FROM app.public_job_list() l)) g
                                           WHERE g.gender_pref IN ('any', $8::text)))
          AND ($9::text IS NULL OR CASE WHEN $1::uuid[] IS NULL THEN (published_at, id) < ($9::timestamptz, $10::uuid)
                                       ELSE array_position($1::uuid[], id) > array_position($1::uuid[], $10::uuid) END)
        ORDER BY array_position($1::uuid[], id), published_at DESC, id DESC
        LIMIT $11`,
      [await this.textMatches(q), ...rest, after?.ts ?? null, after?.id ?? null, limit],
    );
  }

  /** Counts next to each filter, over everything the current filters match (not just one page). */
  async facets(filters: PublicJobFilters): Promise<Record<string, Record<string, number>>> {
    const [q, ...rest] = filters;
    const rows = await this.many<{ facet: string; value: string; n: number }>(
      `WITH base AS (SELECT id, category::text AS category, city, employment_type::text AS employment_type, workplace::text AS workplace
                       FROM app.public_job_list()
                      WHERE ($1::uuid[] IS NULL OR id = ANY($1::uuid[]))
                        AND ($2::text IS NULL OR category::text = $2)
                        AND ($3::text IS NULL OR city = $3)
                        AND ($4::text IS NULL OR employment_type::text = $4)
                        AND ($5::text IS NULL OR workplace::text = $5)
                        AND ($6::int IS NULL OR published_at > now() - make_interval(days => $6::int))
                        AND ($7::numeric IS NULL OR coalesce(salary_max, salary_min) >= $7::numeric)
                        AND ($8::text IS NULL OR id IN (SELECT g.job_id FROM app.public_job_genders(ARRAY(SELECT l.id FROM app.public_job_list() l)) g
                                                         WHERE g.gender_pref IN ('any', $8::text))))
       SELECT 'category' AS facet, category AS value, count(*)::int AS n FROM base GROUP BY category
       UNION ALL SELECT 'city', city, count(*)::int FROM base GROUP BY city
       UNION ALL SELECT 'employment_type', employment_type, count(*)::int FROM base GROUP BY employment_type
       UNION ALL SELECT 'workplace', workplace, count(*)::int FROM base GROUP BY workplace`,
      [await this.textMatches(q), ...rest],
    );
    const facets: Record<string, Record<string, number>> = { category: {}, city: {}, employment_type: {}, workplace: {} };
    for (const f of rows) facets[f.facet]![f.value] = f.n;
    return facets;
  }

  /**
   * The open jobs that hold every searched word at the start of a word (an Arabic article or "و" may come before it), in title,
   * description or company name. Jobs with more of the words in the title come first, then newest. null when nothing is searched.
   * أ إ آ read as ا, ى as ي, ة as ه; diacritics and the stretching stroke are ignored. % and _ are ordinary characters.
   */
  private async textMatches(q: string | null): Promise<string[] | null> {
    if (q === null) return null;
    const rows = await this.many<{ id: string }>(
      `WITH norm AS (
         SELECT l.id, l.published_at,
                ' ' || regexp_replace(translate(lower(l.title), $2, $3), $4, ' ', 'g') AS head,
                ' ' || regexp_replace(translate(lower(concat_ws(' ', l.title, l.description, l.company_name)), $2, $3), $4, ' ', 'g') AS body
           FROM app.public_job_list() l),
       words AS (
         SELECT w FROM unnest(regexp_split_to_array(regexp_replace(translate(lower($1), $2, $3), $4, ' ', 'g'), ' ')) AS w WHERE w <> '')
       SELECT n.id
         FROM norm n CROSS JOIN words
        CROSS JOIN LATERAL (
          SELECT bool_or(strpos(n.head, ' ' || p || words.w) > 0) AS in_head, bool_or(strpos(n.body, ' ' || p || words.w) > 0) AS in_body
            FROM unnest($5::text[]) AS p) hit
        GROUP BY n.id, n.published_at
       HAVING bool_and(hit.in_body)
        ORDER BY count(*) FILTER (WHERE hit.in_head) DESC, n.published_at DESC, n.id DESC`,
      [q, SPELLING.from, SPELLING.to, SEPARATORS, PREFIXES],
    );
    return rows.map((r) => r.id);
  }

  /** One listed job by its slug; null when it is not listed (never published, or no longer open). */
  bySlug(slug: string): Promise<PublicJobRow | null> {
    return this.maybeOne<PublicJobRow>(
      `SELECT id, slug, title, description, category::text AS category, city, area, employment_type::text AS employment_type,
              workplace::text AS workplace, work_days::int[] AS work_days, to_char(start_time, 'HH24:MI') AS start_time,
              to_char(end_time, 'HH24:MI') AS end_time, shift::text AS shift, weekly_hours::float8 AS weekly_hours,
              salary_min::float8 AS salary_min, salary_max::float8 AS salary_max, salary_basis::text AS salary_basis,
              company_name, industry, published_at, expires_at, avg_response_days::float8 AS avg_response_days,
              published_at::text AS cursor_ts
         FROM app.public_job_list()
        WHERE slug = $1`,
      [slug],
    );
  }

  /** The company behind a listed, non-confidential job: name, field, verified flag, typical reply time, how many jobs are open. */
  companyOfJob(jobId: string): Promise<{
    company_name: string;
    industry: string | null;
    verified: boolean;
    avg_response_days: number | null;
    open_jobs: number;
  } | null> {
    return this.maybeOne(
      `SELECT company_name, industry, verified, avg_response_days::float8 AS avg_response_days, open_jobs
         FROM app.public_company_profile($1::uuid)`,
      [jobId],
    );
  }

  /** The open, non-confidential jobs of the company behind this job (newest first, at most 20). */
  companyJobs(jobId: string): Promise<PublicJobRow[]> {
    return this.many<PublicJobRow>(
      `SELECT id, slug, title, description, category::text AS category, city, area, employment_type::text AS employment_type,
              workplace::text AS workplace, work_days::int[] AS work_days, to_char(start_time, 'HH24:MI') AS start_time,
              to_char(end_time, 'HH24:MI') AS end_time, shift::text AS shift, weekly_hours::float8 AS weekly_hours,
              salary_min::float8 AS salary_min, salary_max::float8 AS salary_max, salary_basis::text AS salary_basis,
              company_name, industry, published_at, expires_at, avg_response_days::float8 AS avg_response_days,
              published_at::text AS cursor_ts
         FROM app.public_job_list() l
        WHERE l.id IN (SELECT job_id FROM app.public_company_jobs($1::uuid))
        ORDER BY published_at DESC, id DESC`,
      [jobId],
    );
  }

  /** The company's contact details and map point for a listed, non-confidential job (null when there are none). */
  async contactOfJob(jobId: string): Promise<{
    phone: string | null;
    email: string | null;
    address: string | null;
    lat: number | null;
    lng: number | null;
    about: string | null;
    city: string | null;
    benefits: string[];
    size_band: string | null;
    website: string | null;
    founded_year: number | null;
  } | null> {
    const c = await this.maybeOne<{
      address: string | null;
      lat: number | null;
      lng: number | null;
      about: string | null;
      city: string | null;
      benefits: string[];
      size_band: string | null;
      website: string | null;
      founded_year: number | null;
    }>('SELECT address, lat, lng, about, city, benefits, size_band, website, founded_year FROM app.public_job_contact($1::uuid)', [jobId]);
    // Applicants see where the company is, not how to reach it outside the platform: phone and email stay with the company.
    return c === null ? null : { ...c, phone: null, email: null };
  }

  /** How many applications each listed job has (a number only, no names). Jobs that are not listed are left out. */
  async applicantCounts(ids: string[]): Promise<Map<string, number>> {
    if (ids.length === 0) return new Map();
    const rows = await this.many<{ job_id: string; applicants: number }>(
      'SELECT job_id, applicants FROM app.public_job_applicant_counts($1::uuid[])',
      [ids],
    );
    return new Map(rows.map((r) => [r.job_id, r.applicants]));
  }

  /** Which of these listed jobs show a company logo (verified company, not confidential). */
  async logoJobs(ids: string[]): Promise<Set<string>> {
    if (ids.length === 0) return new Set();
    const rows = await this.many<{ job_id: string }>('SELECT job_id FROM app.public_job_logos($1::uuid[])', [ids]);
    return new Set(rows.map((r) => r.job_id));
  }

  /** Whether the company of this listed job has a cover the public may see. */
  async hasCover(jobId: string): Promise<boolean> {
    return (await this.many('SELECT 1 FROM app.public_job_cover($1)', [jobId])).length > 0;
  }

  /** The gender each of these listed jobs is meant for (any, male or female). */
  async genderOf(ids: string[]): Promise<Map<string, string>> {
    if (ids.length === 0) return new Map();
    const rows = await this.many<{ job_id: string; gender_pref: string }>(
      'SELECT job_id, gender_pref FROM app.public_job_genders($1::uuid[])',
      [ids],
    );
    return new Map(rows.map((r) => [r.job_id, r.gender_pref]));
  }

  /** True when a job with this slug was published once and is no longer listed (410), false when it never was (404). */
  async gone(slug: string): Promise<boolean> {
    return this.scalar<boolean>('SELECT app.public_job_gone($1) AS v', [slug]);
  }

  categories(): Promise<Array<{ category: string; track: string; name_ar: string }>> {
    return this.many('SELECT category::text AS category, track, name_ar FROM app.category_settings ORDER BY sort_order, category');
  }
}
