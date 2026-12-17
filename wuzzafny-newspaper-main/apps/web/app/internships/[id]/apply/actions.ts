'use server';

import { redirect } from 'next/navigation';
import { ApiError } from '../../../../lib/api';
import { applyToInternship } from '../../../../lib/internships';
import { requireAccessToken } from '../../../../lib/session';
import { getT } from '../../../../lib/i18n/server';

export interface ApplyState {
  error?: string;
}

export async function applyAction(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const t = await getT();
  const id = String(form.get('id') ?? '');
  const here = `/internships/${encodeURIComponent(id)}/apply`;
  const token = await requireAccessToken(here);
  const motivation = String(form.get('motivation') ?? '').trim();
  const entry_task_answer = String(form.get('answer') ?? '').trim();
  if (!motivation) return { error: t('اكتب سطرين ليه عايز المجال ده.') };
  if (!entry_task_answer) return { error: t('اكتب إجابة مهمة الدخول.') };
  try {
    const r = await applyToInternship({ internship_id: id, motivation, entry_task_answer }, token);
    if (!r.ok) {
      if (r.problem.status === 401) redirect(`/session/refresh?next=${encodeURIComponent(here)}`);
      return {
        error:
          r.problem.code === 'consent_required'
            ? t('محتاج توافق على معالجة بياناتك الأول: قدّم على أي وظيفة ووافق، وبعدها ارجع.')
            : r.problem.code === 'conflict'
              ? t('إنت قدّمت على التدريب ده قبل كده.')
              : r.problem.message_ar,
      };
    }
  } catch (e) {
    if (e instanceof ApiError) return { error: t('مقدرناش نوصّل للخدمة دلوقتي. جرّب تاني.') };
    throw e;
  }
  redirect('/me/internships?applied=1');
}
