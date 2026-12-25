import { MAX_DOCUMENT_BYTES } from './documents';
import { GOVERNORATES } from './governorates';
import { CATEGORIES, toAsciiDigits } from './job-form';
import { toE164 } from './phone';

// The CV page's form (/cv): what it offers, and the check that runs in the page before anything is sent and again on the server.

/** The words beside the tick box. The API keeps this name with each CV, so new words need a new name (migration 079). */
export const CV_CONSENT_VERSION = 'cv-form-v1';

/** A field that is not in the list. */
export const OTHER_CATEGORY = 'other';

export const EXPERIENCE_BANDS: Record<string, string> = {
  student: 'طالب أو لسه متخرج',
  '0-2': 'لحد سنتين',
  '3-5': 'من 3 لـ 5 سنين',
  '6+': '6 سنين أو أكتر',
};

export const CV_ACCEPT =
  '.pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png';

export type CvField =
  'file' | 'full_name' | 'phone' | 'email' | 'category' | 'category_other' | 'governorate' | 'expected_salary' | 'consent';
/** The seven that have to be filled in. The progress bar counts them. */
export const CV_NEEDED: CvField[] = ['file', 'full_name', 'phone', 'email', 'category', 'governorate', 'consent'];

export interface CvReading {
  /** Ready for the API. */
  values: Record<string, string>;
  file: File | null;
  /** What is missing or wrong, in the order of the page. */
  problems: Partial<Record<CvField, string>>;
}

export function readCvForm(form: FormData): CvReading {
  const text = (k: string) => {
    const v = form.get(k);
    return typeof v === 'string' ? v.trim() : '';
  };
  const problems: CvReading['problems'] = {};
  const picked = form.get('file');
  const file = picked instanceof File && picked.size > 0 ? picked : null;
  const typed = text('link');
  // People write linkedin.com/in/… as they see it, with no https.
  const link = typed && !/^https?:\/\//i.test(typed) ? `https://${typed}` : typed;

  if (file && file.size > MAX_DOCUMENT_BYTES) problems.file = 'الملف أكبر من 5 ميجا. صغره، أو ابعت لينك بداله.';
  else if (file && !/\.(pdf|docx?|jpe?g|png)$/i.test(file.name)) problems.file = 'الملف لازم يكون PDF أو Word أو صورة (JPG أو PNG).';
  else if (link && !isAddress(link)) problems.file = 'اللينك مش مظبوط. انسخه من فوق في المتصفح.';
  else if (!file && !link) problems.file = 'ارفع الـ CV، أو ضيف لينك بداله.';

  const full_name = text('full_name');
  if (full_name.length < 2) problems.full_name = 'اكتب اسمك.';
  const phone = toE164(text('phone'), text('phone_cc') || undefined);
  if (!phone) problems.phone = text('phone') ? 'الرقم مش مظبوط للبلد اللي اخترتها.' : 'اكتب رقم موبايلك.';
  const email = text('email');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) problems.email = email ? 'الإيميل مش مظبوط.' : 'اكتب إيميلك.';
  const category = text('category');
  if (category !== OTHER_CATEGORY && !CATEGORIES.includes(category)) problems.category = 'اختار المجال.';
  const category_other = category === OTHER_CATEGORY ? text('category_other').slice(0, 80) : '';
  if (category === OTHER_CATEGORY && category_other.length < 2) problems.category_other = 'اكتب تخصصك.';
  const governorate = text('governorate');
  if (!GOVERNORATES.includes(governorate)) problems.governorate = 'اختار المحافظة.';
  const experience = text('experience');
  // 9,000 and ٩٠٠٠ are the same number, and 0 says nothing.
  const salary = toAsciiDigits(text('expected_salary')).replace(/[\s,،٬]/g, '');
  if (salary && !(/^[0-9]{1,7}$/.test(salary) && Number(salary) <= 1_000_000)) problems.expected_salary = 'اكتب المرتب رقم بس، زي 9000.';
  if (text('consent') !== 'on') problems.consent = 'محتاجين موافقتك عشان نحتفظ بالـ CV.';

  const values: Record<string, string> = {
    full_name: full_name.slice(0, 120),
    phone: phone ?? '',
    email,
    category,
    category_other,
    governorate,
    experience: Object.hasOwn(EXPERIENCE_BANDS, experience) ? experience : '',
    expected_salary: Number(salary) > 0 ? String(Number(salary)) : '',
    message: text('message').slice(0, 2000),
    link,
    consent_version: CV_CONSENT_VERSION,
  };
  return { values: Object.fromEntries(Object.entries(values).filter(([, v]) => v !== '')), file, problems };
}

function isAddress(link: string): boolean {
  try {
    return link.length <= 300 && new URL(link).hostname.includes('.');
  } catch {
    return false;
  }
}
