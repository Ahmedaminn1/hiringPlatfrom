import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { idParam, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { MAX_DOCUMENT_BYTES, MAX_PHOTO_BYTES, sniffDocument, sniffLogo, type FileStore } from '../../shared/file-store.js';
import type { Router } from '../../types.js';

interface CvRow {
  storage_key: string;
  size_bytes: string | number;
  created_at: Date | string;
  file_name: string | null;
}

/** What the candidate named the file, without any folder part or control characters. */
const cleanName = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null;
  const base = raw.split(/[\\/]/).pop() ?? '';
  const name = [...base]
    .filter((ch) => ch.charCodeAt(0) > 0x1f && ch.charCodeAt(0) !== 0x7f)
    .join('')
    .trim()
    .slice(0, 120);
  return name || null;
};

/** The candidate's own file rows, and the company's one door to them (migration 032). */
class CvRepository extends BaseRepository {
  mine(): Promise<CvRow[]> {
    return this.many<CvRow>(
      `SELECT storage_key, size_bytes, created_at, file_name FROM app.candidate_files
        WHERE candidate_id = app.current_candidate() AND kind = 'cv' ORDER BY created_at DESC`,
    );
  }

  async replace(key: string, mime: string, size: number, name: string | null): Promise<void> {
    // The old row goes; migration 031 queues its object for deletion.
    await this.exec(`DELETE FROM app.candidate_files WHERE candidate_id = app.current_candidate() AND kind = 'cv'`);
    await this.exec(
      `INSERT INTO app.candidate_files(candidate_id, kind, storage_key, mime_type, size_bytes, file_name)
       VALUES (app.current_candidate(), 'cv', $1, $2, $3, $4)`,
      [key, mime, size, name],
    );
  }

  async remove(): Promise<void> {
    await this.exec(`DELETE FROM app.candidate_files WHERE candidate_id = app.current_candidate() AND kind = 'cv'`);
  }

  /** The candidate's own photo, if any. Only the candidate reaches this row. */
  async photo(): Promise<{ storage_key: string; mime_type: string } | null> {
    return this.maybeOne<{ storage_key: string; mime_type: string }>(
      `SELECT storage_key, mime_type FROM app.candidate_files
        WHERE candidate_id = app.current_candidate() AND kind = 'profile_photo' ORDER BY created_at DESC LIMIT 1`,
    );
  }

  async replacePhoto(key: string, mime: string, size: number): Promise<void> {
    // The old photo goes; migration 031 queues its object for deletion.
    await this.exec(`DELETE FROM app.candidate_files WHERE candidate_id = app.current_candidate() AND kind = 'profile_photo'`);
    await this.exec(
      `INSERT INTO app.candidate_files(candidate_id, kind, storage_key, mime_type, size_bytes)
       VALUES (app.current_candidate(), 'profile_photo', $1, $2, $3)`,
      [key, mime, size],
    );
  }

  async removePhoto(): Promise<void> {
    await this.exec(`DELETE FROM app.candidate_files WHERE candidate_id = app.current_candidate() AND kind = 'profile_photo'`);
  }

  open(applicationId: string): Promise<string> {
    return this.scalar<string>('SELECT app.open_candidate_cv($1) AS v', [applicationId]);
  }
}

const present = (r: CvRow | undefined) =>
  r
    ? { has_cv: true, size_bytes: Number(r.size_bytes), uploaded_at: new Date(r.created_at).toISOString(), file_name: r.file_name }
    : { has_cv: false };

export function registerCvRoutes(app: Router, { db, files }: ModuleDeps): void {
  const store = (): FileStore => {
    if (!files) throw fail('files_unavailable');
    return files;
  };

  app.get('/me/cv', async (c) => {
    const claims = requireActor(c, 'candidate');
    return c.json(present((await withSession(db, claims, (tx) => new CvRepository(tx).mine()))[0]));
  });

  app.post('/me/cv', async (c) => {
    const claims = requireActor(c, 'candidate');
    const bucket = store();
    let form: Record<string, unknown>;
    try {
      form = await c.req.parseBody();
    } catch {
      throw fail('bad_request');
    }
    const file = form.file;
    if (!(file instanceof Blob) || file.size === 0) throw fail('bad_request');
    if (file.size > MAX_DOCUMENT_BYTES) throw fail('payload_too_large');
    const bytes = await file.arrayBuffer();
    const type = sniffDocument(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 8)));
    if (!type) throw fail('file_type_not_allowed');
    const name = cleanName((file as { name?: unknown }).name);
    const key = `cv/${claims.candidate_id}/${crypto.randomUUID()}.${type.extension}`;
    await bucket.put(key, bytes, type.contentType);
    try {
      await withSession(db, claims, (tx) => new CvRepository(tx).replace(key, type.contentType, bytes.byteLength, name));
    } catch (e) {
      await bucket.delete(key);
      throw e;
    }
    return c.json({ has_cv: true, size_bytes: bytes.byteLength, uploaded_at: new Date().toISOString(), file_name: name }, 201);
  });

  app.delete('/me/cv', async (c) => {
    const claims = requireActor(c, 'candidate');
    await withSession(db, claims, (tx) => new CvRepository(tx).remove());
    return c.body(null, 204);
  });

  app.get('/me/photo', async (c) => {
    const claims = requireActor(c, 'candidate');
    const row = await withSession(db, claims, (tx) => new CvRepository(tx).photo());
    return c.json({ has_photo: Boolean(row) });
  });

  app.get('/me/photo/file', async (c) => {
    const claims = requireActor(c, 'candidate');
    const row = await withSession(db, claims, (tx) => new CvRepository(tx).photo());
    if (!row) throw fail('not_found');
    const file = await store().get(row.storage_key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, {
      'content-type': file.contentType,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      'cache-control': 'private, no-cache',
    });
  });

  app.post('/me/photo', async (c) => {
    const claims = requireActor(c, 'candidate');
    const bucket = store();
    let form: Record<string, unknown>;
    try {
      form = await c.req.parseBody();
    } catch {
      throw fail('bad_request');
    }
    const file = form.file;
    if (!(file instanceof Blob) || file.size === 0) throw fail('bad_request');
    if (file.size > MAX_PHOTO_BYTES) throw fail('payload_too_large');
    const bytes = await file.arrayBuffer();
    const type = sniffLogo(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 16)));
    if (!type) throw fail('file_type_not_allowed');
    const key = `photo/${claims.candidate_id}/${crypto.randomUUID()}.${type.extension}`;
    await bucket.put(key, bytes, type.contentType);
    try {
      await withSession(db, claims, (tx) => new CvRepository(tx).replacePhoto(key, type.contentType, bytes.byteLength));
    } catch (e) {
      await bucket.delete(key);
      throw e;
    }
    return c.json({ has_photo: true }, 201);
  });

  app.delete('/me/photo', async (c) => {
    const claims = requireActor(c, 'candidate');
    await withSession(db, claims, (tx) => new CvRepository(tx).removePhoto());
    return c.body(null, 204);
  });

  app.post('/company/applications/:id/cv', async (c) => {
    const claims = requireActor(c, 'staff');
    const id = idParam(c);
    const bucket = store();
    const key = await withSession(db, claims, (tx) => new CvRepository(tx).open(id));
    const file = await bucket.get(key);
    if (!file) throw fail('document_not_available');
    return c.body(file.bytes, 200, {
      'content-type': file.contentType,
      'content-disposition': `attachment; filename="cv.${key.split('.').pop() ?? 'bin'}"`,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    });
  });
}
