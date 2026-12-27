import { getLangAndT } from '../../lib/i18n/server';
import { msg } from '../../lib/i18n/lang';
const PROBLEMS: Record<string, string> = {
  payment_incomplete: msg('اكتب المبلغ ورقم العملية وعدد الأيام.'),
  phone_required: msg('اكتب الرقم اللي اتصلت بيه.'),
  reason_required: msg('اختار السبب.'),
  phone_call_required: msg('لازم تسجل مكالمة ناجحة الأول.'),
  verification_not_pending: msg('الشركة مش مستنية توثيق.'),
  program_incomplete: msg('اكتب الاسم والرابط وتاريخ البداية.'),
  note_required: msg('اكتب 10 حروف على الأقل.'),
  number_required: msg('اكتب رقم صحيح.'),
  setting_out_of_range: msg('الرقم برة الحدود المسموحة.'),
  senior_admin_required: msg('محتاجة مشرف أول.'),
  confirm_required: msg('علم على التأكيد الأول.'),
  second_admin_required: msg('إيقاف الشركة محتاج مشرف أول، أو موافقة مشرف أول تاني.'),
  action_not_applicable: msg('حالة الشركة اتغيرت قبل كده. حدث الصفحة.'),
  forbidden: msg('مالكش صلاحية للخطوة دي (محتاجة مشرف أول).'),
  invalid_plan: msg('راجع بيانات الباقة: الاسم والسعر والمدة لازم، والأعداد أرقام صحيحة.'),
  plan_name_taken: msg('فيه باقة بنفس الاسم.'),
  plan_not_found: msg('الباقة دي مش متاحة. اختار غيرها.'),
  document_not_found: msg('الملف مش موجود.'),
  interview_time_required: msg('اختار يوم وساعة المقابلة.'),
  stage_label_required: msg('اكتب اسم المرحلة.'),
  done_by_required: msg('اكتب اسم اللي عمل الخطوة.'),
  cv_lead_not_found: msg('بياناته اتمسحت قبل كده.'),
  company_not_found: msg('الشركة دي مش موجودة.'),
  candidate_not_found: msg('المتقدم ده مش موجود.'),
  failed: msg('حصل خطأ ومقدرناش نكمل. جرب تاني.'),
};

/** What happened to the last decision, from the address. */
export async function Outcome({ sp, done }: { sp: Record<string, string | string[] | undefined>; done: string }) {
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
      {PROBLEMS[sp.problem] ? t(PROBLEMS[sp.problem] ?? '') : t('الخطوة اترفضت ({code}).', { code: sp.problem })}
    </p>
  );
}
