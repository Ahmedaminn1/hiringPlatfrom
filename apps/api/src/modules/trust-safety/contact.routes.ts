import { BaseRepository } from '../../db/base-repository.js';
import { withSession } from '../../db/session.js';
import { readBody, requireActor, type ModuleDeps } from '../../http/route-kit.js';
import { StaffAccess } from '../../shared/staff-access.js';
import type { Router } from '../../types.js';
import { AuditLog } from '../platform/index.js';
import { CompanyContactInput } from './schemas.js';

interface ContactRow {
  phone: string | null;
  email: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  about: string | null;
  city: string | null;
  benefits: string[];
  website: string | null;
  founded_year: number | null;
  size_band: string | null;
  industry: string | null;
}

/** The contact row is reachable only through the functions of migration 045. */
class ContactRepository extends BaseRepository {
  async mine(): Promise<ContactRow> {
    return (
      (await this.maybeOne<ContactRow>(
        'SELECT phone, email, address, lat, lng, about, city, benefits, website, founded_year, size_band, industry FROM app.my_company_contact()',
      )) ?? {
        phone: null,
        email: null,
        address: null,
        lat: null,
        lng: null,
        about: null,
        city: null,
        benefits: [],
        website: null,
        founded_year: null,
        size_band: null,
        industry: null,
      }
    );
  }
  async canEdit(): Promise<boolean> {
    return (await this.scalar<string | null>('SELECT app.current_staff_role()::text AS v')) === 'company_owner';
  }
  set(i: CompanyContactInput): Promise<void> {
    return this.exec('SELECT app.company_contact_set($1, $2, $3, $4, $5, $6, $7, $8::text[], $9, $10::smallint, $11, $12)', [
      i.phone ?? null,
      i.email ?? null,
      i.address ?? null,
      i.lat ?? null,
      i.lng ?? null,
      i.about ?? null,
      i.city ?? null,
      i.benefits ?? [],
      i.website ?? null,
      i.founded_year ?? null,
      i.size_band ?? null,
      i.industry ?? null,
    ]);
  }
}

/** Company contact details and map point: any team member reads them, only the owner changes them. */
export function registerContactRoutes(app: Router, { db }: ModuleDeps): void {
  app.get('/employer/company/contact', async (c) => {
    const claims = requireActor(c, 'staff');
    const { row, can_edit } = await withSession(db, claims, async (tx) => {
      const repo = new ContactRepository(tx);
      return { row: await repo.mine(), can_edit: await repo.canEdit() };
    });
    return c.json({ ...row, can_edit });
  });

  app.put('/employer/company/contact', async (c) => {
    const claims = requireActor(c, 'staff');
    const input = await readBody(c, CompanyContactInput);
    await withSession(db, claims, async (tx) => {
      await new StaffAccess(tx).require('company_owner');
      await new ContactRepository(tx).set(input);
      await new AuditLog(tx).staffAction('company_contact.set', 'company', claims.company_id ?? '', {});
    });
    return c.json({ saved: true });
  });
}
