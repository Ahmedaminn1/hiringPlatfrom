import { translator, type Lang, type Translate } from './i18n/lang';

// Arabic labels for the codes the API sends. A code we do not know is shown as it is rather than hidden.
const EMPLOYMENT: Record<string, string> = { full_time: 'دوام كامل', part_time: 'دوام جزئي', freelance: 'عمل حر', internship: 'تدريب' };
const WORKPLACE: Record<string, string> = { onsite: 'من مقر الشركة', remote: 'عن بعد', hybrid: 'هجين' };
const BASIS: Record<string, string> = { net: 'صافي', gross: 'إجمالي' };

export const employmentLabel = (code: string): string => EMPLOYMENT[code] ?? code;
/** The size bands a company picks from, in order: [from, to] people (to is null for the last, open band). */
export const SIZE_BANDS: Record<string, [number, number | null]> = {
  '1-10': [1, 10],
  '11-50': [11, 50],
  '51-200': [51, 200],
  '201-1000': [201, 1000],
  '1000+': [1000, null],
};
/** "من ٥١ إلى ٢٠٠ موظف", or "أكتر من ١٬٠٠٠ موظف" for the last band; the code as it is when unknown. Worded with من/إلى so the order of the numbers reads right in Arabic. */
export function sizeBandLabel(code: string | null | undefined, l: Loc = ARABIC): string | null {
  if (!code) return null;
  const b = SIZE_BANDS[code];
  if (!b) return code;
  return b[1] === null
    ? l.t('أكتر من {n} موظف', { n: numberLabel(b[0], l) })
    : l.t('من {a} إلى {b} موظف', { a: numberLabel(b[0], l), b: numberLabel(b[1], l) });
}

/** Who the job is for; null when for everyone (nothing is shown). */
export const genderLabel = (code: string | undefined | null): string | null =>
  code === 'male' ? 'ذكور' : code === 'female' ? 'إناث' : null;
export const workplaceLabel = (code: string): string => WORKPLACE[code] ?? code;

/** The visitor's language and its translator, as `getLangAndT()` returns them. Left out, a label is Arabic. */
export interface Loc {
  lang: Lang;
  t: Translate;
}
const ARABIC: Loc = { lang: 'ar', t: translator('ar', {}) };
const localeOf = (l: Loc): string => (l.lang === 'en' ? 'en-GB' : 'ar-EG');
const formats = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat>();
/** One formatter per language and shape, made once. */
function fmt<T extends Intl.DateTimeFormat | Intl.NumberFormat>(l: Loc, shape: string, make: (locale: string) => T): T {
  const key = `${l.lang}|${shape}`;
  let f = formats.get(key);
  if (!f) {
    f = make(localeOf(l));
    formats.set(key, f);
  }
  return f as T;
}
const moneyFmt = (l: Loc) => fmt(l, 'money', (loc) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }));

export function salaryLabel(s: { min: number; max: number; basis: string } | null | undefined, l: Loc = ARABIC): string | null {
  if (!s) return null;
  const m = moneyFmt(l);
  const range = s.min === s.max ? m.format(s.min) : l.t('من {a} إلى {b}', { a: m.format(s.min), b: m.format(s.max) });
  return l.t('{range} جنيه ({basis})', { range, basis: l.t(BASIS[s.basis] ?? s.basis) });
}

/** The pay as the job header shows it: "المرتب (صافي)" over "٨٬٠٠٠ – ١٠٬٠٠٠ ج.م". */
export function salaryParts(
  s: { min: number; max: number; basis: string } | null | undefined,
  l: Loc = ARABIC,
): { label: string; value: string } | null {
  if (!s) return null;
  const m = moneyFmt(l);
  const range = s.min === s.max ? m.format(s.min) : `${m.format(s.min)} – ${m.format(s.max)}`;
  return { label: `${l.t('المرتب')} (${l.t(BASIS[s.basis] ?? s.basis)})`, value: `${range} ${l.t('ج.م')}` };
}

const DAYS = ['الأحد', 'الإثنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const SHIFT: Record<string, string> = { morning_evening: 'صباحي ومسائي', rotating: 'ورديات متغيرة' };

/** "الأحد، الإثنين ..." from the API's 0 = Sunday ... 6 = Saturday. */
export const workDaysLabel = (days: number[], l: Loc = ARABIC): string =>
  [...days]
    .sort((a, b) => a - b)
    .map((d) => l.t(DAYS[d] ?? String(d)))
    .join(l.lang === 'en' ? ', ' : '، ');
/** The seven days, Sunday first, as the API numbers them (0 = Sunday). */
export const weekDayLabels = (l: Loc = ARABIC): string[] => DAYS.map((d) => l.t(d));
export const shiftLabel = (code: string | undefined, l: Loc = ARABIC): string | null => (code && SHIFT[code] ? l.t(SHIFT[code]) : null);

export const dateLabel = (iso: string | null | undefined, l: Loc = ARABIC): string | null =>
  iso
    ? fmt(
        l,
        'date',
        (loc) => new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }),
      ).format(new Date(iso))
    : null;

/** A whole number in the digits the rest of the page uses (٣ in Arabic, 3 in English). */
export const numberLabel = (n: number, l: Loc = ARABIC): string => moneyFmt(l).format(n);

/** "١٢ متقدم": one and two have words of their own, and from three to ten the word is plural. */
export function applicantsLabel(n: number, l: Loc = ARABIC): string {
  if (n === 1) return l.t('متقدم واحد');
  if (n === 2) return l.t('متقدمين اتنين');
  return n >= 3 && n <= 10 ? l.t('{n} متقدمين', { n }) : l.t('{n} متقدم', { n });
}

export function jobsLabel(n: number, l: Loc = ARABIC): string {
  if (n === 1) return l.t('وظيفة واحدة');
  if (n === 2) return l.t('وظيفتين');
  return n >= 3 && n <= 10 ? l.t('{n} وظايف', { n }) : l.t('{n} وظيفة', { n });
}

const JOB_STATUS: Record<string, string> = {
  draft: 'مسودة',
  pending_review: 'في المراجعة',
  published: 'منشورة',
  paused: 'موقوفة مؤقتا',
  hidden: 'مخفية',
  closed: 'مقفولة',
  expired: 'منتهية',
};
const APP_STATUS: Record<string, string> = {
  draft: 'مسودة',
  submitted: 'اتبعت',
  voice_requested: 'مطلوب تسجيل صوتي',
  under_review: 'قيد المراجعة',
  shortlisted: 'في القايمة المختصرة',
  interview_scheduled: 'مقابلة متحددة',
  offer: 'عرض',
  hired: 'اتعين',
  offer_declined: 'رفض العرض',
  rejected: 'مستبعد',
  withdrawn: 'سحب الطلب',
  job_closed: 'الوظيفة اتقفلت',
};
const MOVE: Record<string, string> = { under_review: 'نقل للمراجعة', shortlisted: 'ضم للقايمة المختصرة', rejected: 'استبعاد' };
const CHECK: Record<string, string> = { met: 'متحقق', not_met: 'غير متحقق', unverified: 'مش متأكد منه', partial: 'جزئي' };
export const jobStatusLabel = (c: string): string => JOB_STATUS[c] ?? c;
export const appStatusLabel = (c: string): string => APP_STATUS[c] ?? c;
export const moveLabel = (c: string): string => MOVE[c] ?? c;
export const checkLabel = (c: string): string => CHECK[c] ?? c;

// ---- the SMS-link pages: times are always Cairo time, in Arabic digits ----
const dayFormat = (l: Loc) =>
  fmt(
    l,
    'day',
    (loc) => new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }),
  );
const clockFormat = (l: Loc) =>
  fmt(l, 'clock', (loc) => new Intl.DateTimeFormat(loc, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Cairo' }));
/** The separator between items of a list: a comma in the language's own form. */
export const commaSep = (l: Loc): string => (l.lang === 'en' ? ', ' : '، ');
const comma = commaSep;
/** "الأحد ١٣ ديسمبر ٢٠٢٦، ٥:٠٠ م". */
export const candidateDateTimeLabel = (iso: string | null | undefined, l: Loc = ARABIC): string | null =>
  iso ? `${dayFormat(l).format(new Date(iso))}${comma(l)}${clockFormat(l).format(new Date(iso))}` : null;
/** The same moment in its two parts, for a list that sets the hour under the day: "الأحد ١٣ ديسمبر ٢٠٢٦" and "٥:٠٠ م". */
export const dayAndClock = (iso: string, l: Loc = ARABIC): { day: string; clock: string } => ({
  day: dayFormat(l).format(new Date(iso)),
  clock: clockFormat(l).format(new Date(iso)),
});
/** An hour of the day as a job keeps it, "17:00", the way people say it: "٥:٠٠ م", "5:00 pm". */
export const hourLabel = (time: string, l: Loc = ARABIC): string =>
  /^\d{2}:\d{2}$/.test(time) ? clockFormat(l).format(new Date(`2026-01-01T${time}:00+02:00`)) : time;
/** A proposed time: the day, then from and to. */
export const slotLabel = (s: { start: string; end: string }, l: Loc = ARABIC): string =>
  `${dayFormat(l).format(new Date(s.start))}${comma(l)}${l.t('من {a} إلى {b}', {
    a: clockFormat(l).format(new Date(s.start)),
    b: clockFormat(l).format(new Date(s.end)),
  })}`;

const CANDIDATE_INTERVIEW_STATUS: Record<string, string> = {
  proposed: 'مستني تأكيدك',
  reschedule_requested: 'طلبت ميعاد تاني',
  confirmed: 'اتأكدت',
  cancelled_by_company: 'الشركة لغت المقابلة',
  cancelled_by_candidate: 'إنت اعتذرت عن المقابلة',
  attended: 'المقابلة اتعملت',
  no_show: 'اتسجل إنك ماحضرتش',
};
export const candidateInterviewStatusLabel = (c: string): string => CANDIDATE_INTERVIEW_STATUS[c] ?? c;

const ABSENCE_RESPONSE: Record<string, string> = {
  attended: 'أنا حضرت المقابلة',
  company_changed: 'الشركة غيرت الميعاد أو المكان',
  emergency: 'حصلت لي ظرف طارئ',
  other: 'سبب تاني',
};
export const absenceResponseLabel = (c: string): string => ABSENCE_RESPONSE[c] ?? c;
const INTERVIEW: Record<string, string> = {
  proposed: 'مواعيد مقترحة، مستنيين رد المرشح',
  confirmed: 'المرشح أكد',
  reschedule_requested: 'المرشح طلب ميعاد تاني',
  cancelled_by_candidate: 'المرشح لغى',
  cancelled_by_company: 'الشركة لغت',
  attended: 'حضر',
  no_show: 'ماحضرش',
};
export const interviewStatusLabel = (c: string): string => INTERVIEW[c] ?? c;

export const dateTimeLabel = (iso: string | null | undefined, l: Loc = ARABIC): string | null =>
  iso
    ? fmt(
        l,
        'datetime',
        (loc) => new Intl.DateTimeFormat(loc, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }),
      ).format(new Date(iso))
    : null;

/** The other way round, to fill a datetime-local box with the time it holds. */
export const isoToCairoLocal = (iso: string): string =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Cairo', dateStyle: 'short', timeStyle: 'short' })
    .format(new Date(iso))
    .replace(' ', 'T');

/** "2026-12-20T14:30" typed as Cairo time (datetime-local has no zone) as an exact moment. null when it is not a date. */
export function cairoLocalToIso(local: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local.trim());
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number) as [number, number, number, number, number];
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  // Cairo's offset at that moment (+2 in winter, +3 in summer time), found by asking the formatter what Cairo time `asUtc` is.
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(asUtc));
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const shown = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
  const offset = shown - asUtc;
  const t = asUtc - offset;
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

const SUB: Record<string, string> = { trial: 'تجريبي', active: 'شغال', grace: 'فترة سماح', lapsed: 'منتهي', deleted: 'محذوف' };
const VERIF: Record<string, string> = {
  not_submitted: 'لسه ماتقدمش للتوثيق',
  pending: 'في انتظار المراجعة',
  verified: 'موثقة',
  needs_correction: 'محتاج تصحيح',
  rejected: 'مرفوض',
};
const APPEAL: Record<string, string> = { submitted: 'اتقدم', in_review: 'قيد المراجعة', accepted: 'اتقبل', rejected: 'اترفض' };
const HIDE: Record<string, string> = { restored: 'اتعاد نشرها', kept_hidden: 'فضلت مخفية' };
export const subscriptionStatusLabel = (c: string): string => SUB[c] ?? c;
export const verificationLabel = (c: string): string => VERIF[c] ?? c;
export const appealStatusLabel = (c: string): string => APPEAL[c] ?? c;
export const hideDecisionLabel = (c: string | null): string => (c ? (HIDE[c] ?? c) : 'مستنيين قرار الإدارة');

const TEAM_ROLES: Record<string, string> = { company_owner: 'صاحب الشركة', recruiter: 'مسؤول توظيف', dept_manager: 'مدير قسم' };
export const teamRoleLabel = (r: string): string => TEAM_ROLES[r] ?? r;
const TEAM_STATUS: Record<string, string> = { invited: 'الدعوة اتبعتت', active: 'شغال', disabled: 'موقوف' };
export const teamStatusLabel = (s: string): string => TEAM_STATUS[s] ?? s;
// Only the API's own result: the page never decides "success" itself.
const HIRE_RESULTS: Record<string, string> = {
  pending: 'لسه مستني تقييم الـ 90 يوم',
  not_retained: 'مكملش',
  retained_successful: 'كمل وناجح',
  retained_not_successful: 'كمل وغير ناجح',
  not_measurable: 'مش قابل للقياس',
};
export const hireResultLabel = (r: string): string => HIRE_RESULTS[r] ?? r;

/** Why an admin returned a job. The API takes any short code; these are the ones this app sends. */
export const JOB_RETURN_REASONS: Record<string, string> = {
  unclear: 'الإعلان مش واضح',
  missing_info: 'بيانات ناقصة',
  misleading: 'مرتب أو شغل غير الحقيقي',
  discrimination: 'شروط فيها تمييز أو مخالفة للقانون',
  asks_for_money: 'بيطلب فلوس أو بيانات حساسة من المتقدم',
  duplicate: 'وظيفة مكررة',
  other: 'سبب تاني',
};
export const jobReturnReasonLabel = (c: string): string => JOB_RETURN_REASONS[c] ?? c;

const REVIEW_FLAGS: Record<string, string> = {
  no_working_hours_times: 'مفيش مواعيد شغل',
  no_must_requirements: 'مفيش شرط أساسي',
  salary_hidden_from_ad: 'المرتب مخفي من الإعلان',
  company_not_verified: 'الشركة مش موثقة',
};
export const reviewFlagLabel = (c: string): string => REVIEW_FLAGS[c] ?? c;

export const REPORT_REASONS: Record<string, string> = {
  money_request: 'طلب فلوس أو رسوم',
  sensitive_data_request: 'طلب بيانات حساسة (بطاقة أو بنك)',
  fake_job: 'وظيفة وهمية أو مش موجودة',
  discriminatory: 'تمييز أو شروط غير قانونية',
  misleading: 'مضللة (المرتب أو الشغل غير الحقيقي)',
  other: 'سبب تاني',
};
const OTHER_REPORT_REASONS: Record<string, string> = { fake_data: 'بيانات مزيفة', inappropriate_behavior: 'سلوك غير لائق' };
export const reportReasonLabel = (c: string): string => REPORT_REASONS[c] ?? OTHER_REPORT_REASONS[c] ?? c;

/** The appeals a candidate can open from their applications. A data correction needs the profile screens (not built yet). */
export const CANDIDATE_APPEAL_KINDS: Record<string, string> = {
  human_review: 'عايز إنسان يراجع طلبي',
  result_dispute: 'معترض على النتيجة',
};
const OTHER_APPEAL_KINDS: Record<string, string> = { data_correction: 'تصحيح بيانات', transcription_error: 'خطأ في التفريغ' };
export const appealKindLabel = (c: string): string => CANDIDATE_APPEAL_KINDS[c] ?? OTHER_APPEAL_KINDS[c] ?? c;

export const JOB_SEARCH: Record<string, string> = {
  immediate: 'متاح فورا',
  open_to_offers: 'مفتوح للعروض',
  not_looking: 'مش بدور دلوقتي',
};
export const FACT_TYPES: Record<string, string> = {
  experience: 'خبرة',
  education: 'تعليم',
  skill: 'مهارة',
  language: 'لغة',
  certificate: 'شهادة',
  location: 'مكان',
  expected_salary: 'المرتب المتوقع',
  availability: 'متاح من',
  other: 'معلومة تانية',
};
export const FACT_STATUS: Record<string, string> = {
  extracted: 'مستنية تأكيدك',
  candidate_confirmed: 'أكدتها',
  candidate_corrected: 'صححتها',
  verified: 'متحقق منها',
  disputed: 'عليها اعتراض',
};
export const SETTING_LABELS: Record<string, string> = {
  weekly_application_limit: 'أقصى تقديمات للمرشح في الأسبوع',
  default_shortlist_size: 'عدد القايمة المختصرة',
  coverage_threshold_pct: 'أقل نسبة تغطية (%)',
  data_refresh_months: 'تحديث بيانات المرشح كل (شهور)',
  inactive_delete_months: 'مسح الحساب الخامل بعد (شهور)',
  recording_retention_days: 'حفظ التسجيلات (أيام)',
  appeal_sla_working_days: 'مهلة الرد على الاعتراض (أيام عمل)',
  deletion_sla_days: 'مهلة مسح البيانات (أيام)',
  default_trial_days: 'الفترة التجريبية (أيام)',
  founding_trial_days: 'الفترة التجريبية للمؤسسين (أيام)',
  otp_ttl_seconds: 'صلاحية كود الدخول (ثواني)',
  otp_max_attempts: 'محاولات كتابة الكود غلط',
  otp_lock_minutes: 'قفل الرقم بعد المحاولات الغلط (دقايق)',
  otp_requests_per_phone: 'أقصى أكواد للرقم في الفترة',
  otp_request_window_minutes: 'طول الفترة (دقايق)',
  otp_requests_per_phone_day: 'أقصى أكواد للرقم في اليوم',
  otp_requests_per_ip_hour: 'أقصى أكواد من نفس الشبكة في الساعة',
  login_max_failures: 'محاولات الباسورد الغلط',
  login_failure_minutes: 'تتحسب المحاولات خلال (دقايق)',
  login_lock_minutes: 'قفل الدخول (دقايق)',
  admin_totp_required: 'كود تطبيق التحقق عند دخول الأدمن',
};

/** Settings that are saved together, with the range the database accepts for each (migration 077). */
export type SettingField = [key: string, min: number, max: number];
export const OTP_LIMIT_SETTINGS: SettingField[] = [
  ['otp_requests_per_phone', 1, 20],
  ['otp_request_window_minutes', 1, 60],
  ['otp_requests_per_phone_day', 1, 100],
  ['otp_requests_per_ip_hour', 1, 1000],
];
export const OTP_CODE_SETTINGS: SettingField[] = [
  ['otp_ttl_seconds', 60, 900],
  ['otp_max_attempts', 1, 10],
  ['otp_lock_minutes', 1, 720],
];
export const LOGIN_SETTINGS: SettingField[] = [
  ['login_max_failures', 3, 20],
  ['login_failure_minutes', 1, 720],
  ['login_lock_minutes', 1, 720],
];

export const VERIFICATION_LABELS: Record<string, string> = {
  not_submitted: 'لسه ما طلبتش التوثيق',
  pending: 'مستنية مراجعة التوثيق',
  verified: 'موثقة',
  needs_correction: 'محتاجة تصحيح',
  rejected: 'التوثيق اترفض',
};
export const SUSPEND_REASONS: Record<string, string> = {
  fraud: 'احتيال أو بيانات مزورة',
  fake_company: 'شركة وهمية',
  abuse: 'إساءة للمرشحين',
  payment: 'مشكلة في الدفع',
  other: 'سبب تاني',
};
export const SUBSCRIPTION_LABELS: Record<string, string> = {
  trial: 'فترة تجريبية',
  active: 'شغال',
  grace: 'في فترة السماح',
  lapsed: 'انتهى',
  deleted: 'اتلغى',
};
export const VERIFICATION_REASONS: Record<string, string> = {
  doc_expired: 'مستند منتهي',
  name_mismatch: 'الاسم مش مطابق',
  phone_not_company: 'التليفون مش بتاع الشركة',
  activity_not_suitable: 'النشاط مش مناسب',
  docs_unclear: 'المستندات مش واضحة',
  other: 'سبب تاني',
};

/** Days since a job was published (0 = today); null when there is no valid date. */
export function daysSince(iso: string | null | undefined, now: number = Date.now()): number | null {
  if (!iso) return null;
  const ms = now - new Date(iso).getTime();
  return Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 86_400_000)) : null;
}

/** A word that stands alone in a list starts with a capital in English. */
export const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

const INTERVIEW_PLATFORM: Record<string, string> = {
  zoom: 'Zoom',
  teams: 'Microsoft Teams',
  google_meet: 'Google Meet',
  other: 'منصة تانية',
};
export const interviewPlatformLabel = (c: string): string => INTERVIEW_PLATFORM[c] ?? c;

const DRESS_CODE: Record<string, string> = {
  formal: 'رسمي (Formal)',
  semi_formal: 'شبه رسمي (Semi-formal)',
  casual: 'كاجوال (Casual)',
};
export const dressCodeLabel = (c: string): string => DRESS_CODE[c] ?? c;
