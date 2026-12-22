import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { fail } from '../../http/errors/index.js';
import { idParam, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { MAX_COVER_BYTES, MAX_LOGO_BYTES, sniffLogo, type FileStore } from '../../shared/file-store.js';
import { StaffAccess } from '../../shared/staff-access.js';
import type { Router } from '../../types.js';
import { AuditLog } from '../platform/index.js';

interface LogoRow {
  storage_key: string | null;
  content_type: string | null;
  verified: boolean;
}

/** The logo rows are reachable only through the functions of migration 041. */
class LogoRepository extends BaseRepository {
  async mine(): Promise<LogoRow | null> {
    return this.maybeOne<LogoRow>('SELECT storage_key, content_type, verified FROM app.my_company_logo()');
  }
  name(): Promise<string | null> {
    return this.scalar<string | null>('SELECT app.my_company_name() AS v');
  }
  async canEdit(): Promise<boolean> {
    return (await this.scalar<string | null>('SELECT app.current_staff_role()::text AS v')) === 'company_owner';
  }
  set(key: string, type: string): Promise<void> {
    return this.exec('SELECT app.company_logo_set($1, $2)', [key, type]);
  }
  remove(): Promise<void> {
    return this.exec('SELECT app.company_logo_remove()');
  }
  async mineCover(): Promise<LogoRow | null> {
    return this.maybeOne<LogoRow>('SELECT storage_key, content_type, verified FROM app.my_company_cover()');
  }
  setCover(key: string, type: string): Promise<void> {
    return this.exec('SELECT app.company_cover_set($1, $2)', [key, type]);
  }
  removeCover(): Promise<void> {
    return this.exec('SELECT app.company_cover_remove()');
  }
  /** A job's company cover for the public: null unless the company is verified, the job is listed and not confidential. */
  coverForJob(jobId: string): Promise<{ storage_key: string; content_type: string } | null> {
    return this.maybeOne('SELECT storage_key, content_type FROM app.public_job_cover($1)', [jobId]);
  }
  /** A job's logo for the public: null unless the company is verified, the job is listed and not confidential. */
  forJob(jobId: string): Promise<{ storage_key: string; content_type: string } | null> {
    return this.maybeOne('SELECT storage_key, content_type FROM app.public_job_logo($1)', [jobId]);
  }
}

const imageHeaders = (contentType: string, cache: string) => ({
  'content-type': contentType,
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; sandbox",
  'cache-control': cache,
});

/** Company logo: the owner uploads one image; it shows on the company's listed jobs once the company is verified. */
export function registerLogoRoutes(app: Router, { db, files }: ModuleDeps): void {
  const store = (): FileStore => {
    if (!files) throw fail('files_unavailable');
    return files;
  };

  app.get('/employer/company/logo', async (c) => {
    const claims = requireActor(c, 'staff');
    const { row, can_edit, name } = await withSession(db, claims, async (tx) => {
      const repo = new LogoRepository(tx);
      return { row: await repo.mine(), can_edit: await repo.canEdit(), name: await repo.name() };
    });
    return c.json({ has_logo: Boolean(row?.storage_key), verified: row?.verified ?? false, can_edit, name });
  });

  /** The company sees its own logo even before it is verified. */
  app.get('/employer/company/logo/file', async (c) => {
    const claims = requireActor(c, 'staff');
    const row = await withSession(db, claims, (tx) => new LogoRepository(tx).mine());
    if (!row?.storage_key || !row.content_type) throw fail('not_found');
    const file = await store().get(row.storage_key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, imageHeaders(file.contentType, 'private, no-cache'));
  });

  app.put('/employer/company/logo', async (c) => {
    const claims = requireActor(c, 'staff');
    await withSession(db, claims, (tx) => new StaffAccess(tx).require('company_owner'));
    const bucket = store();
    let form: Record<string, unknown>;
    try {
      form = await c.req.parseBody();
    } catch {
      throw fail('bad_request');
    }
    const file = form.file;
    if (!(file instanceof Blob) || file.size === 0) throw fail('bad_request');
    if (file.size > MAX_LOGO_BYTES) throw fail('payload_too_large');
    const bytes = await file.arrayBuffer();
    const type = sniffLogo(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 16)));
    if (!type) throw fail('file_type_not_allowed');
    const key = `logo/${claims.company_id}/${crypto.randomUUID()}.${type.extension}`;
    await bucket.put(key, bytes, type.contentType);
    try {
      await withSession(db, claims, async (tx) => {
        await new LogoRepository(tx).set(key, type.contentType);
        await new AuditLog(tx).staffAction('company_logo.set', 'company', claims.company_id ?? '', {});
      });
    } catch (e) {
      await bucket.delete(key);
      throw e;
    }
    return c.json({ has_logo: true });
  });

  app.delete('/employer/company/logo', async (c) => {
    const claims = requireActor(c, 'staff');
    await withSession(db, claims, async (tx) => {
      await new StaffAccess(tx).require('company_owner');
      await new LogoRepository(tx).remove();
      await new AuditLog(tx).staffAction('company_logo.remove', 'company', claims.company_id ?? '', {});
    });
    return c.json({ has_logo: false });
  });

  app.get('/employer/company/cover', async (c) => {
    const claims = requireActor(c, 'staff');
    const { row, can_edit } = await withSession(db, claims, async (tx) => {
      const repo = new LogoRepository(tx);
      return { row: await repo.mineCover(), can_edit: await repo.canEdit() };
    });
    return c.json({ has_cover: Boolean(row?.storage_key), verified: row?.verified ?? false, can_edit });
  });

  app.get('/employer/company/cover/file', async (c) => {
    const claims = requireActor(c, 'staff');
    const row = await withSession(db, claims, (tx) => new LogoRepository(tx).mineCover());
    if (!row?.storage_key || !row.content_type) throw fail('not_found');
    const file = await store().get(row.storage_key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, imageHeaders(file.contentType, 'private, no-cache'));
  });

  app.put('/employer/company/cover', async (c) => {
    const claims = requireActor(c, 'staff');
    await withSession(db, claims, (tx) => new StaffAccess(tx).require('company_owner'));
    const bucket = store();
    let form: Record<string, unknown>;
    try {
      form = await c.req.parseBody();
    } catch {
      throw fail('bad_request');
    }
    const file = form.file;
    if (!(file instanceof Blob) || file.size === 0) throw fail('bad_request');
    if (file.size > MAX_COVER_BYTES) throw fail('payload_too_large');
    const bytes = await file.arrayBuffer();
    const type = sniffLogo(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 16)));
    if (!type) throw fail('file_type_not_allowed');
    const key = `cover/${claims.company_id}/${crypto.randomUUID()}.${type.extension}`;
    await bucket.put(key, bytes, type.contentType);
    try {
      await withSession(db, claims, async (tx) => {
        await new LogoRepository(tx).setCover(key, type.contentType);
        await new AuditLog(tx).staffAction('company_cover.set', 'company', claims.company_id ?? '', {});
      });
    } catch (e) {
      await bucket.delete(key);
      throw e;
    }
    return c.json({ has_cover: true });
  });

  app.delete('/employer/company/cover', async (c) => {
    const claims = requireActor(c, 'staff');
    await withSession(db, claims, async (tx) => {
      await new StaffAccess(tx).require('company_owner');
      await new LogoRepository(tx).removeCover();
      await new AuditLog(tx).staffAction('company_cover.remove', 'company', claims.company_id ?? '', {});
    });
    return c.json({ has_cover: false });
  });

  /** GET /v1/public/jobs/:id/cover: no token. 404 for anything that is not a listed job of a verified company with a cover. */
  app.get('/public/jobs/:id/cover', async (c) => {
    const id = idParam(c);
    const row = await withSession(db, null, (tx) => new LogoRepository(tx).coverForJob(id));
    if (!row) throw fail('not_found');
    const etag = `"${row.storage_key.slice(row.storage_key.lastIndexOf('/') + 1)}"`;
    if (c.req.header('if-none-match') === etag) return c.body(null, 304, { etag, 'cache-control': 'public, no-cache' });
    const file = await store().get(row.storage_key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, { ...imageHeaders(file.contentType, 'public, no-cache'), etag });
  });

  /** GET /v1/public/jobs/:id/logo: no token. 404 for anything that is not a listed job of a verified company with a logo. */
  app.get('/public/jobs/:id/logo', async (c) => {
    const id = idParam(c);
    const row = await withSession(db, null, (tx) => new LogoRepository(tx).forJob(id));
    if (!row) throw fail('not_found');
    // A new upload gets a new key, so the key names the picture: the browser asks every time and gets 304 until it changes.
    const etag = `"${row.storage_key.slice(row.storage_key.lastIndexOf('/') + 1)}"`;
    if (c.req.header('if-none-match') === etag) return c.body(null, 304, { etag, 'cache-control': 'public, no-cache' });
    const file = await store().get(row.storage_key);
    if (!file) throw fail('not_found');
    return c.body(file.bytes, 200, { ...imageHeaders(file.contentType, 'public, no-cache'), etag });
  });
}
