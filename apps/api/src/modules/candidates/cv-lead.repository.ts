import { BaseRepository } from '../../db/base-repository.js';
import type { Cursor } from '../../shared/cursor.js';
import { SPELLING } from '../../shared/spelling.js';
import type { CvLeadInput, CvLeadsQuery } from './cv-lead.schemas.js';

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
  consent_version: string;
  created_at: Date | string;
  sent_at: Date | string;
  cursor_ts: string;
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
              message, link, file_name, has_cv, status, consent_version, created_at, sent_at, sent_at::text AS cursor_ts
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

  async mark(id: string, status: string): Promise<void> {
    await this.one('UPDATE app.cv_leads SET status = $2 WHERE id = $1 RETURNING id', [id, status], 'cv_lead_not_found');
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
