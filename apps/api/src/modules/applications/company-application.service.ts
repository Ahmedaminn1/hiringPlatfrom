import type { Tx } from '../../db/session.js';
import { encodeCursor, decodeCursor } from '../../shared/cursor.js';
import { StaffAccess } from '../../shared/staff-access.js';
import { fail } from '../../http/errors/index.js';
import { CompanyApplicationRepository } from './company-application.repository.js';
import { presentApplicant, presentCard, presentDetail, presentShortlistEntry, type ApplicantCard } from './company.presenter.js';
import type { ApplicantsQuery, BulkStageInput, DecisionInput, StageInput } from './schemas.js';

/**
 * The company reads its applicants and moves them (docs/phase-3/BATCH-3-APPLICANTS.md). A person always decides (G5/T5):
 * nothing here changes a stage by itself, and matching, when it exists, will only rank.
 */
const addDays = (date: string, days: number): string => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export class CompanyApplicationService {
  constructor(
    private readonly repo: CompanyApplicationRepository,
    private readonly staff: StaffAccess,
  ) {}

  static for(tx: Tx): CompanyApplicationService {
    return new CompanyApplicationService(new CompanyApplicationRepository(tx), new StaffAccess(tx));
  }

  /** The card shown under each applicant in a list: one query for the facts and one for the photos, whatever the page size. */
  private async cards(rows: Array<{ application_id: string; status: string }>): Promise<Map<string, ApplicantCard>> {
    const ids = rows.map((r) => r.application_id);
    if (ids.length === 0) return new Map();
    const [facts, photos, readable] = await Promise.all([this.repo.cardFacts(ids), this.repo.withPhoto(ids), this.repo.readable(ids)]);
    return new Map(
      rows
        .filter((r) => readable.has(r.application_id))
        .map((r) => [
          r.application_id,
          presentCard(
            r.status,
            facts.filter((f) => f.application_id === r.application_id),
            photos.has(r.application_id),
          ),
        ]),
    );
  }

  /** The applicant's photo, from the stage where the company sees the full name. */
  async photo(applicationId: string): Promise<string> {
    await this.staff.require('company_owner', 'recruiter', 'dept_manager');
    const row = await this.repo.detail(applicationId);
    if (!row || !['shortlisted', 'interview_scheduled', 'offer', 'hired'].includes(row.status)) throw fail('not_found');
    if (!(await this.repo.readable([applicationId])).has(applicationId)) throw fail('not_found');
    const photo = await this.repo.photoKey(applicationId);
    if (!photo) throw fail('not_found');
    return photo.storage_key;
  }

  async list(jobId: string, q: ApplicantsQuery) {
    await this.staff.require('company_owner', 'recruiter', 'dept_manager');
    if (!(await this.repo.jobVisible(jobId))) throw fail('not_found');
    const cur = q.cursor ? decodeCursor(q.cursor) : null;
    const rows = await this.repo.applicants({
      jobId,
      status: q.status ?? null,
      view: q.view,
      sort: q.sort,
      cursorTs: cur?.ts ?? null,
      cursorId: cur?.id ?? null,
      limit: q.limit + 1,
    });
    const page = rows.slice(0, q.limit);
    const last = page[page.length - 1];
    const cards = await this.cards(page);
    // Only where the CV may be read, so a plan's CV limit is not walked around through the list.
    const contacts = await this.repo.contacts([...(await this.repo.readable(page.map((r) => r.application_id)))]);
    return {
      items: page.map((r) => ({
        ...presentApplicant(r, cards.get(r.application_id)),
        contact: contacts.get(r.application_id) ?? null,
      })),
      next_cursor: rows.length > q.limit && last ? encodeCursor(last.sort_ts, last.application_id) : null,
    };
  }

  async shortlist(jobId: string) {
    await this.staff.require('company_owner', 'recruiter', 'dept_manager');
    if (!(await this.repo.jobVisible(jobId))) throw fail('not_found');
    const rows = await this.repo.shortlist(jobId);
    const readable = await this.repo.readable(rows.map((r) => r.application_id));
    const checks = await this.repo.checks([...readable]);
    const cards = await this.cards(rows);
    return rows.map((r) =>
      presentShortlistEntry(
        r,
        checks.filter((c) => c.application_id === r.application_id),
        cards.get(r.application_id),
      ),
    );
  }

  async detail(id: string) {
    await this.staff.require('company_owner', 'recruiter', 'dept_manager');
    // Row-level security: another company's or an unassigned job's application is not found, and costs nothing.
    if (!(await this.repo.detail(id))) throw fail('not_found');
    const open = await this.repo.openCv(id);
    if (open) await this.repo.recordView(id);
    const row = await this.repo.detail(id);
    if (!row) throw fail('not_found');
    const history = await this.repo.history(id);
    if (!open) return presentDetail(row, { checks: [], answers: [], history, facts: [], locked: true });
    const [checks, answers, facts] = [await this.repo.checks([id]), await this.repo.answers(id), await this.repo.facts(id)];
    const card = (await this.cards([row])).get(id);
    const contact = (await this.repo.contacts([id])).get(id) ?? null;
    return presentDetail(row, { checks, answers, history, facts, card, contact });
  }

  async changeStage(id: string, input: StageInput) {
    await this.staff.require('company_owner', 'recruiter');
    const status = await this.repo.changeStage(id, input.to_status, input.reason_code ?? null, input.note ?? null);
    return { application_id: id, status };
  }

  /** The final decision, once. Hiring schedules the 90-day check (start date + 90, internal measurement only). */
  async recordDecision(id: string, input: DecisionInput) {
    await this.staff.require('company_owner', 'recruiter');
    const decisionId = await this.repo.recordDecision(
      id,
      input.decision,
      input.reason_code ?? null,
      input.start_date ?? null,
      input.targets_agreed ?? null,
    );
    return {
      decision_id: decisionId,
      application_id: id,
      status: input.decision,
      outcome_check_due: input.decision === 'hired' ? addDays(input.start_date!, 90) : null,
    };
  }

  /** One move for many applications; each one stands alone, and the batch can be undone for 30 seconds. */
  async bulkChangeStage(input: BulkStageInput) {
    await this.staff.require('company_owner', 'recruiter');
    const r = await this.repo.bulkChangeStage(input.application_ids, input.to_status, input.reason_code ?? null, input.note ?? null);
    return {
      undo_token: r.operation_id,
      to_status: r.to_status,
      moved: r.moved,
      undo_expires_at: new Date(r.undo_expires_at).toISOString(),
      results: r.results.map((x) => ({ application_id: x.application_id, outcome: x.outcome, reason: x.reason ?? null })),
    };
  }

  async undoBulkStage(operationId: string) {
    await this.staff.require('company_owner', 'recruiter');
    const r = await this.repo.undoBulkStage(operationId);
    return { undo_token: r.operation_id, restored: r.restored, results: r.results };
  }

  async rejectionReasons() {
    await this.staff.require('company_owner', 'recruiter', 'dept_manager');
    return this.repo.rejectionReasons();
  }
}
