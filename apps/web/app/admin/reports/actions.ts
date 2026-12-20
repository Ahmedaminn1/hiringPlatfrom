'use server';

import { redirect } from 'next/navigation';
import { decideReport, hideJob } from '../../../lib/admin';
import { actAsAdmin } from '../../../lib/admin-page';

const HERE = '/admin/reports';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function decideReportAction(form: FormData): Promise<void> {
  const id = String(form.get('id') ?? '');
  const choice = String(form.get('decision') ?? '');
  const decision = choice === 'upheld' || choice === 'remove_job' ? 'upheld' : 'dismissed';
  const resolution = String(form.get('note') ?? '').trim();
  if (resolution.length < 10) redirect(`${HERE}?problem=note_required`);
  const jobId = String(form.get('job_id') ?? '');
  await actAsAdmin(HERE, async (t) => {
    // Remove the job first: if that fails the report stays open and the admin sees why.
    if (choice === 'remove_job' && UUID.test(jobId)) {
      const hidden = await hideJob(jobId, resolution, t);
      if (!hidden.ok) return hidden;
    }
    return decideReport(id, { decision, resolution }, t);
  });
}
