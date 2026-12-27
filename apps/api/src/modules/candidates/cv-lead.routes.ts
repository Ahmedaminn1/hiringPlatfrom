import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { idParam, readBody, readQuery, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { decodeCursor, encodeCursor } from '../../shared/cursor.js';
import { cleanName, MAX_DOCUMENT_BYTES, sniffCv, type FileStore } from '../../shared/file-store.js';
import type { Ctx, Router } from '../../types.js';
import { CvLeadInput, CvLeadsQuery, CvLeadUpdate } from './cv-lead.schemas.js';
import { cvLeadFilters, CvLeadRepository, type CvLeadRow, type CvLeadStep } from './cv-lead.repository.js';

const iso = (v: Date | string): string => new Date(v).toISOString();

const present = (r: CvLeadRow, steps: CvLeadStep[]) => ({
  ...r,
  history: steps
    .filter((s) => s.lead_id === r.id)
    .slice(0, 20)
    .map((s) => ({
      at: iso(s.at),
      by: s.by,
      status: s.status,
      stage_label: s.stage_label,
      interview_at: s.interview_at && iso(s.interview_at),
    })),
  interview_at: r.interview_at === null ? null : new Date(r.interview_at).toISOString(),
  created_at: new Date(r.created_at).toISOString(),
  sent_at: new Date(r.sent_at).toISOString(),
  // Only for the next page's address. JSON leaves it out.
  cursor_ts: undefined,
});

/** The form's text values, with the empty ones left out, and its file if there is one. */
async function readForm(c: Ctx): Promise<{ values: Record<string, string>; file: File | null }> {
  let form: Record<string, unknown>;
  try {
    form = await c.req.parseBody();
  } catch {
    throw fail('bad_request');
  }
  const values: Record<string, string> = {};
  for (const [k, v] of Object.entries(form)) if (typeof v === 'string' && v.trim() !== '') values[k] = v;
  return { values, file: form.file instanceof File && form.file.size > 0 ? form.file : null };
}

/** A CV and a few details from someone with no account, and what the platform's team does with them. */
export function registerCvLeadRoutes(app: Router, { db, files, clientIp, countKey, botCheck }: ModuleDeps): void {
  const store = (): FileStore => {
    if (!files) throw fail('files_unavailable');
    return files;
  };

  app.post('/public/cv-leads', async (c) => {
    const { values, file } = await readForm(c);
    // A field people do not see. A program that fills it is told all went well.
    if (values.website) return c.body(null, 202);
    const input = CvLeadInput.parse(values);
    if (!file && !input.link) throw fail('cv_or_link_required');
    let upload: { key: string; bytes: ArrayBuffer; contentType: string; name: string | null } | null = null;
    if (file) {
      if (file.size > MAX_DOCUMENT_BYTES) throw fail('payload_too_large');
      const bytes = await file.arrayBuffer();
      const type = sniffCv(new Uint8Array(bytes));
      if (!type) throw fail('cv_type_not_allowed');
      const key = `cv-leads/${crypto.randomUUID()}.${type.extension}`;
      upload = { key, bytes, contentType: type.contentType, name: cleanName(file.name) };
    }
    const ip = clientIp(c);
    if (botCheck && !(await botCheck(values['cf-turnstile-response'] ?? '', ip))) throw fail('bot_check_failed');
    const bucket = upload ? store() : null;
    // Counted before anything is stored.
    await withSession(db, null, (tx) => new CvLeadRepository(tx).countTry(countKey('phone', input.phone), countKey('ip', ip)));
    if (upload) await bucket!.put(upload.key, upload.bytes, upload.contentType);
    try {
      await withSession(db, null, (tx) => new CvLeadRepository(tx).save(input, upload));
    } catch (e) {
      if (upload) await bucket!.delete(upload.key);
      throw e;
    }
    return c.body(null, 202);
  });

  app.get('/admin/cv-leads', async (c) => {
    const claims = requireActor(c, 'admin');
    const q = readQuery(c, CvLeadsQuery);
    const after = q.cursor ? decodeCursor(q.cursor) : null;
    const filters = cvLeadFilters(q);
    const { rows, totals, stage_labels, steps } = await withSession(db, claims, async (tx) => {
      const repo = new CvLeadRepository(tx);
      const rows = await repo.page(filters, after, q.limit + 1);
      return {
        rows,
        steps: await repo.history(rows.map((r) => r.id)),
        totals: await repo.totals(filters),
        stage_labels: await repo.stageLabels(),
      };
    });
    const last = rows.length > q.limit ? rows[q.limit - 1]! : null;
    return c.json({
      items: rows.slice(0, q.limit).map((r) => present(r, steps)),
      next_cursor: last && encodeCursor(last.cursor_ts, last.id),
      ...totals,
      stage_labels,
    });
  });

  app.patch('/admin/cv-leads/:id', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const update = await readBody(c, CvLeadUpdate);
    await withSession(db, claims, (tx) => new CvLeadRepository(tx).mark(id, update));
    return c.body(null, 204);
  });

  app.delete('/admin/cv-leads/:id', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    await withSession(db, claims, (tx) => new CvLeadRepository(tx).remove(id));
    return c.body(null, 204);
  });

  // A POST, because each time is written to the audit log.
  app.post('/admin/cv-leads/:id/open', async (c) => {
    const claims = requireActor(c, 'admin');
    const id = idParam(c);
    const bucket = store();
    const cv = await withSession(db, claims, (tx) => new CvLeadRepository(tx).open(id));
    const file = await bucket.get(cv.key);
    if (!file) throw fail('document_not_found');
    const extension = cv.key.split('.').pop() ?? 'bin';
    // Always a download, never shown inside the site: it is a stranger's file. Named after the person, so a folder of them can be read.
    return c.body(file.bytes, 200, {
      'content-type': file.contentType,
      'content-disposition': `attachment; filename="cv.${extension}"; filename*=UTF-8''${encodeURIComponent(`${cv.person} - CV.${extension}`)}`,
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
    });
  });
}
