import { getLangAndT } from '../../../lib/i18n/server';
import { msg } from '../../../lib/i18n/lang';
const PROBLEMS: Record<string, string> = {
  title_required: msg('اكتب المهمة.'),
  document_required: msg('اكتب اسم المستند.'),
  reject_note_required: msg('اكتب سبب الرفض.'),
  rating_required: msg('اختار التقييم.'),
  targets_required: msg('قول الأهداف اتحققت ولا لأ.'),
  outcome_required: msg('اختار القرار.'),
  end_reason_required: msg('اختار سبب الإنهاء.'),
  probation_already_decided: msg('القرار اتاخد قبل كده.'),
  mentor_note: msg('اختار التقييم واكتب ملاحظة 10 حروف على الأقل.'),
  feedback_required: msg('اكتب ملاحظتك على التسليم.'),
  recommendation_short: msg('اكتب التوصية (30 حرف على الأقل).'),
  no_seats_left: msg('مفيش أماكن فاضية.'),
  talent_pool_consent_missing: msg('المرشح لسه ما وافقش إنكم تحتفظوا ببياناته. هو اللي يوافق من «طلباتي».'),
  talent_pool_not_in_plan: msg('بنك المواهب مش في باقتكم.'),
  forbidden: msg('مالكش صلاحية للخطوة دي.'),
  failed: msg('حصل خطأ ومقدرناش نكمّل. جرّب تاني.'),
};

export async function EmployeeFlash({ sp, done }: { sp: Record<string, string | string[] | undefined>; done: string }) {
  const { t } = await getLangAndT();
  if (sp.done)
    return (
      <p className="notice" role="status">
        {done}
      </p>
    );
  if (typeof sp.problem !== 'string') return null;
  return (
    <p className="error" role="alert">
      {t(PROBLEMS[sp.problem] ?? PROBLEMS.failed ?? '')}
    </p>
  );
}
