import { BaseRepository } from '../../db/base-repository.js';
import type { Cursor } from '../../shared/cursor.js';
import { SPELLING } from '../../shared/spelling.js';
import type { CvLeadInput, CvLeadsQuery, CvLeadUpdate } from './cv-lead.schemas.js';

export interface CvLeadRow {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  category: string | null;
  category_other: string | null;
  governorate: string;
  experience: string | null;
  expected_salary: number | null;
  message: string | null;
  link: string | null;
  file_name: string | null;
  has_cv: boolean;
  status: string;
  interview_at: Date | string | null;
  stage_label: string | null;
  note: string | null;
  consent_version: string;
  created_at: Date | string;
  sent_at: Date | string;
  cursor_ts: string;
}

export interface CvLeadStep {
  lead_id: string;
  at: Date | string;
  by: string;
  /** null: the note was changed. */
  status: string | null;
  stage_label: string | null;
  interview_at: string | null;
}

/** name or email as typed, phone, category, governorate, experience, status: $1 to $6 in every query below. */
export type CvLeadFilters = [string | null, string | null, string | null, string | null, string | null, string | null];

/** 0100 123 4567, +20 100 123 4567 and ٠١٠٠١٢٣٤٥٦٧ all find +201001234567; null when it is not a number. */
function phonePart(q: string): string | null {
  const ascii = q.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  if (!/^[+\d\s()-]+$/.test(ascii)) return null;
  const digits = ascii.replace(/\D/g, '').replace(/^(?:00)?20|^0/, '');
  return digits.length >= 3 ? digits : null;
}

export const cvLeadFilters = (q: CvLeadsQuery): CvLeadFilters => [
  q.q || null,
  q.q ? phonePart(q.q) : null,
  q.category ?? null,
  q.governorate ?? null,
  q.experience ?? null,
  q.status ?? null,
];

/** CVs left on the CV page (migration 079). A visitor only writes, through functions; only an admin's session sees rows. */
export class CvLeadRepository extends BaseRepository {
  /** Counts this try, or refuses it with too_many_requests. */
  async countTry(phoneHash: string, ipHash: string): Promise<void> {
    await this.exec('SELECT app.cv_lead_try($1, $2)', [phoneHash, ipHash]);
  }

  async save(i: CvLeadInput, file: { key: string; name: string | null } | null): Promise<void> {
    await this.exec('SELECT app.cv_lead_save($1, $2, $3, $4::app.job_category, $5, $6, $7, $8, $9, $10, $11, $12, $13)', [
      i.full_name,
      i.phone,
      i.email,
      i.category,
      i.governorate,
      i.experience ?? null,
      i.expected_salary ?? null,
      i.message ?? null,
      i.link ?? null,
      file?.key ?? null,
      file?.name ?? null,
      i.consent_version,
      i.category_other ?? null,
    ]);
  }

  /** The last sent first. The last row of a page is where the next one starts. */
  page(filters: CvLeadFilters, after: Cursor | null, limit: number): Promise<CvLeadRow[]> {
    return this.many<CvLeadRow>(
      `SELECT id, full_name, phone, email::text AS email, category::text AS category, category_other, governorate, experience, expected_salary,
              message, link, file_name, has_cv, status, interview_at, stage_label, note, consent_version, created_at, sent_at, sent_at::text AS cursor_ts
         FROM app.cv_leads
        WHERE ($1::text IS NULL OR strpos(translate(lower(full_name), $10, $11), translate(lower($1), $10, $11)) > 0
               OR strpos(email::text, lower($1)) > 0 OR strpos(phone, $2::text) > 0)
          AND ($3::text IS NULL OR coalesce(category::text, 'other') = $3)
          AND ($4::text IS NULL OR governorate = $4)
          AND ($5::text IS NULL OR experience = $5)
          AND ($6::text IS NULL OR status = $6)
          AND ($7::text IS NULL OR (sent_at, id) < ($7::timestamptz, $8::uuid))
        ORDER BY sent_at DESC, id DESC
        LIMIT $9`,
      [...filters, after?.ts ?? null, after?.id ?? null, limit, SPELLING.from, SPELLING.to],
    );
  }

  /** How many the filters match, and how many of all are still new. */
  async totals(filters: CvLeadFilters): Promise<{ total: number; new_total: number }> {
    return this.one<{ total: number; new_total: number }>(
      `SELECT count(*) FILTER (WHERE ($1::text IS NULL OR strpos(translate(lower(full_name), $7, $8), translate(lower($1), $7, $8)) > 0
                                      OR strpos(email::text, lower($1)) > 0 OR strpos(phone, $2::text) > 0)
                                 AND ($3::text IS NULL OR coalesce(category::text, 'other') = $3)
                                 AND ($4::text IS NULL OR governorate = $4)
                                 AND ($5::text IS NULL OR experience = $5)
                                 AND ($6::text IS NULL OR status = $6))::int AS total,
              count(*) FILTER (WHERE status = 'new')::int AS new_total
         FROM app.cv_leads`,
      [...filters, SPELLING.from, SPELLING.to],
      'internal_error',
    );
  }

  /** The interview time stays on the card after the interview's outcome, until the person goes back to new. */
  async mark(id: string, u: CvLeadUpdate): Promise<void> {
    // Read by the trigger that writes the history; gone when the transaction ends.
    await this.exec("SELECT set_config('app.done_by', $1, true)", [u.done_by ?? '']);
    await this.one(
      `UPDATE app.cv_leads SET
         status = coalesce($2::text, status),
         interview_at = CASE $2::text WHEN 'interview' THEN $3::timestamptz WHEN 'new' THEN NULL ELSE interview_at END,
         stage_label = CASE WHEN $2::text IS NULL THEN stage_label WHEN $2::text = 'custom' THEN $4::text END,
         note = CASE WHEN $5::boolean THEN nullif($6::text, '') ELSE note END
       WHERE id = $1 RETURNING id`,
      [id, u.status ?? null, u.interview_at ?? null, u.stage_label ?? null, u.note !== undefined, u.note ?? null],
      'cv_lead_not_found',
    );
  }

  /** What admins did to these people, newest first, with who and when (the audit log rows of migration 083). */
  history(ids: string[]): Promise<CvLeadStep[]> {
    return this.many<CvLeadStep>(
      `SELECT l.entity_id AS lead_id, l.at, coalesce(l.after->>'done_by', a.full_name, 'Admin') AS by, l.after->>'status' AS status,
              l.after->>'stage_label' AS stage_label, l.after->>'interview_at' AS interview_at
         FROM app.audit_log l LEFT JOIN app.admin_users a ON a.id = l.actor_id
        WHERE l.entity_type = 'cv_lead' AND l.entity_id = ANY ($1::uuid[]) AND l.action IN ('cv_lead.stage', 'cv_lead.note')
        ORDER BY l.id DESC
        LIMIT 1000`,
      [ids],
    );
  }

  /** The stages admins have written before, offered again as they type. */
  async stageLabels(): Promise<string[]> {
    const rows = await this.many<{ v: string }>(
      'SELECT DISTINCT stage_label AS v FROM app.cv_leads WHERE stage_label IS NOT NULL ORDER BY 1 LIMIT 30',
      [],
    );
    return rows.map((r) => r.v);
  }

  /** Whose file it is and where. The one way to the key, and it is logged. */
  async open(id: string): Promise<{ key: string; person: string }> {
    const { full_name } = await this.one<{ full_name: string }>(
      'SELECT full_name FROM app.cv_leads WHERE id = $1',
      [id],
      'cv_lead_not_found',
    );
    return { key: await this.scalar<string>('SELECT app.cv_lead_open($1) AS v', [id]), person: full_name };
  }

  async remove(id: string): Promise<void> {
    await this.exec('SELECT app.cv_lead_delete($1)', [id]);
  }
}
