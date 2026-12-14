'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import {
  createInternship,
  listInternships,
  listOpenPrograms,
  publishInternship,
  savePlan,
  updateInternship,
  type Outcome,
} from '../../../../lib/internships';
import { requireStaffToken } from '../../../../lib/staff-session';
import { getT } from '../../../../lib/i18n/server';

export interface SetupState {
  error?: string;
}

const NEW = '/employer/internships/new';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Creates the draft (or, with internship_id, changes the draft) with its learning plan; with "publish" it then publishes it. */
export async function setupAction(_prev: SetupState, form: FormData): Promise<SetupState> {
  const t = await getT();
  const editing = String(form.get('internship_id') ?? '');
  if (editing && !UUID.test(editing)) return { error: t('التدريب ده مش موجود.') };
  const HERE = editing ? `/employer/internships/${editing}/edit` : NEW;
  const token = await requireStaffToken(HERE);
  const text = (k: string) => String(form.get(k) ?? '').trim();
  const num = (k: string) => Number(text(k));
  const publish = form.get('intent') === 'publish';

  if (!text('program_id')) return { error: t('اختار الدفعة.') };
  if (text('title').length < 3) return { error: t('اكتب المسمى.') };
  if (text('description').length < 10) return { error: t('اكتب وصف التدريب.') };
  if (!(num('stipend_monthly') > 0)) return { error: t('اكتب المكافأة الشهرية. مفيش تدريب ببلاش.') };
  if (!text('mentor_staff_id')) return { error: t('اختار المدرب.') };
  if (text('mentor_background').length < 20) return { error: t('اكتب خبرة المدرب (20 حرف على الأقل).') };
  if (text('entry_task').length < 10) return { error: t('اكتب مهمة الدخول.') };
  const plan: Outcome[] = [1, 2, 3, 4]
    .map((n) => ({
      week_from: num(`from_${n}`),
      week_to: num(`to_${n}`),
      title: text(`goal_${n}`),
      deliverable: text(`deliverable_${n}`),
    }))
    .filter((o) => o.title || o.deliverable);
  if (plan.length < 3) return { error: t('خطة التعلّم محتاجة 3 مخرجات على الأقل.') };
  if (plan.some((o) => !o.title || o.deliverable.length < 10 || !(o.week_from >= 1 && o.week_to >= o.week_from))) {
    return { error: t('كل مخرج محتاج أسابيعه واسمه وهيتسلّم إيه (10 حروف على الأقل).') };
  }
  if (publish && form.get('commitment') !== 'on') return { error: t('لازم توافقوا على التزام المكافأة والإشراف.') };

  let outcome = 'saved=1';
  try {
    const programs = await listOpenPrograms(token);
    const picked = programs.ok ? programs.data.find((p) => p.id === text('program_id')) : undefined;
    const current = editing ? await listInternships(token) : undefined;
    const existing = current?.ok ? current.data.find((i) => i.id === editing) : undefined;
    if (editing && !existing) return { error: t('التدريب ده مش موجود.') };
    // A program fixes category, start and weeks: the internship must match them. An unchanged program keeps what is stored.
    const keep = existing && existing.program_id === text('program_id') ? existing : undefined;
    const program =
      picked ?? (keep ? { id: text('program_id'), category: keep.category, starts_on: keep.starts_on, weeks: keep.weeks } : undefined);
    if (!program) return { error: t('الدفعة دي مش بتستقبل دلوقتي.') };
    const body = {
      program_id: program.id,
      category: program.category,
      starts_on: program.starts_on,
      weeks: program.weeks,
      title: text('title'),
      description: text('description'),
      workplace: text('workplace'),
      hours_per_week: num('hours_per_week'),
      seats: num('seats'),
      stipend_monthly: num('stipend_monthly'),
      stipend_method: text('stipend_method'),
      mentor_staff_id: text('mentor_staff_id'),
      mentor_hours_per_week: num('mentor_hours_per_week'),
      mentor_background: text('mentor_background'),
      entry_task: text('entry_task'),
      entry_task_minutes: num('entry_task_minutes'),
      ...(existing?.city ? { city: existing.city } : {}),
      ...(existing?.stipend_basis ? { stipend_basis: existing.stipend_basis } : {}),
    };
    const made = editing ? await updateInternship(editing, body, token) : await createInternship(body, token);
    if (!made.ok) {
      if (made.problem.status === 401) redirect(`/employer/session/refresh?next=${encodeURIComponent(HERE)}`);
      return { error: made.problem.message_ar };
    }
    const planned = await savePlan(made.data.id, plan, token);
    if (!planned.ok) return { error: planned.problem.message_ar };
    if (publish) {
      const published = await publishInternship(made.data.id, token);
      // The draft is saved; say why it was not published.
      if (!published.ok) return { error: `${t('اتحفظ كمسودة بس ما اتنشرش:')} ${published.problem.message_ar}` };
      outcome = 'published=1';
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نوصّل للخدمة دلوقتي. جرّب تاني.') };
    throw e;
  }
  redirect(editing ? `/employer/internships/${editing}?${outcome}` : `/employer/internships?${outcome}`);
}
