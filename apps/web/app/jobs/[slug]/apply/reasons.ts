import type { Problem } from '../../../../lib/candidate';

type T = (key: string, vars?: Record<string, string | number>) => string;

export interface ToastData {
  /** A new key shows the toast again, even for the same reason. */
  key: number;
  message: string;
  items?: string[];
  action?: { label: string; href: string };
}

const MISSING_LABELS: Record<string, string> = {
  name: 'الاسم',
  city: 'المدينة',
  skills_or_experience: 'مهارة واحدة أو خبرة على الأقل',
};

/** The profile tab that holds the first thing still missing, so the button lands where the work is. */
function tabFor(missing: string[]): string {
  if (missing.includes('name') || missing.includes('city')) return 'general';
  return missing.includes('skills_or_experience') ? 'skills' : 'general';
}

export function profileToast(missing: string[], t: T, slug: string): ToastData {
  const back = `/jobs/${encodeURIComponent(slug)}/apply`;
  return {
    key: Date.now(),
    message: t('ملفك لسه ناقص، كمّله وبعدين قدّم.'),
    items: missing.map((m) => t(MISSING_LABELS[m] ?? m)),
    action: { label: t('كمّل ملفك'), href: `/me/profile/edit?tab=${tabFor(missing)}&back=${encodeURIComponent(back)}` },
  };
}

/** Why an application was refused, in words the candidate can act on, with the one button that fixes it when there is one. */
export function refusalToast(p: Problem, t: T, slug: string): ToastData {
  const here = `/jobs/${encodeURIComponent(slug)}/apply`;
  const key = Date.now();
  switch (p.code) {
    case 'profile_incomplete':
      return profileToast(p.missing, t, slug);
    case 'cv_required':
      return {
        key,
        message: t('محتاج ترفع سيرتك الذاتية (CV) الأول.'),
        action: { label: t('ارفع سيرتك'), href: `/me/profile/edit?tab=cv&back=${encodeURIComponent(here)}` },
      };
    case 'weekly_application_limit_reached':
      return {
        key,
        message: t('خلّصت حصة التقديم لهذا الأسبوع. بتتجدد يوم السبت.'),
        action: { label: t('شوف طلباتك'), href: '/me/applications' },
      };
    case 'already_applied':
      return { key, message: t('إنت قدّمت على الوظيفة دي قبل كده.'), action: { label: t('شوف طلباتك'), href: '/me/applications' } };
    case 'job_not_open':
      return { key, message: t('الوظيفة دي مش متاحة للتقديم دلوقتي.'), action: { label: t('شوف وظايف تانية'), href: '/jobs' } };
    case 'consent_text_not_current':
    case 'policy_version_not_current':
    case 'consent_version_required':
      return { key, message: t('الصفحة قديمة. حدّثها وحاول تاني.'), action: { label: t('حدّث الصفحة'), href: here } };
    default:
      return { key, message: p.message_ar };
  }
}
