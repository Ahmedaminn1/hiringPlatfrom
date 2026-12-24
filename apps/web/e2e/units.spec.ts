// Pure logic with no browser: phone numbers, the "after sign-in" path, the label helpers.
import { expect, test } from '@playwright/test';
import { translator } from '../lib/i18n/lang';
import { applicantsLabel, cairoLocalToIso, candidateDateTimeLabel, dateLabel, hourLabel, slotLabel, workDaysLabel } from '../lib/labels';
import { isLinkToken } from '../lib/link-token';
import { parseJobForm, toAsciiDigits } from '../lib/job-form';
import { lengthLabel, monthsWorked } from '../lib/experience-length';
import { newestFirst } from '../lib/experience-order';
import { maskPhone, toE164, toOtpCode } from '../lib/phone';
import { pointsOf, textDir } from '../lib/text-dir';
import { safeNext } from '../lib/safe-path';
import { postedAgo } from '../lib/posted-ago';
import { refusalToast } from '../app/jobs/[slug]/apply/reasons';

test.describe('text a person typed', () => {
  test('its side comes from most of its letters, not from the first one', () => {
    expect(textDir('React وتصميم صفحات للشركات')).toBe('rtl');
    expect(textDir('Managed the sales team in القاهرة')).toBe('ltr');
    expect(textDir('مدير مبيعات')).toBe('rtl');
    expect(textDir('2024 - 50%', null)).toBeUndefined();
  });
  test('a list is one point per line, also when it was pasted in one line', () => {
    expect(pointsOf('- one\n\n• two\nthree')).toEqual(['one', 'two', 'three']);
    expect(pointsOf('• one • two')).toEqual(['one', 'two']);
    expect(pointsOf('part-time • remote')).toEqual(['part-time • remote']);
  });
});

test.describe('phone numbers', () => {
  test('a number from another listed country', () => {
    expect(toE164('0501234567', 'SA')).toBe('+966501234567');
    expect(toE164('+966 50 123 4567')).toBe('+966501234567');
    // The leading zero is optional, after the country code too.
    for (const typed of ['01012345678', '1012345678', '+2001012345678']) expect(toE164(typed)).toBe('+201012345678');
    expect(toE164('501234567')).toBeNull(); // not Egyptian unless the list says Saudi
    expect(toE164('01012345678', 'SA')).toBeNull();
    expect(toE164('+44 7911 123456')).toBe('+447911123456');
    expect(toE164('+1 212 555 0123')).toBe('+12125550123');
  });
  test('Egyptian mobile numbers in the ways people type them', () => {
    for (const v of [
      '01012345678',
      '+201012345678',
      '00201012345678',
      '201012345678',
      '1012345678',
      '010 1234 5678',
      '010-1234-5678',
      '٠١٠١٢٣٤٥٦٧٨',
      '۰۱۰۱۲۳۴۵۶۷۸',
    ]) {
      expect(toE164(v), v).toBe('+201012345678');
    }
    for (const p of ['010', '011', '012', '015']) expect(toE164(`${p}12345678`)).toBe(`+20${p.slice(1)}12345678`);
  });
  test('anything else is refused', () => {
    for (const v of [
      '',
      '0101234567',
      '010123456789',
      '01312345678',
      '+999123456789',
      '0212345678',
      'abcdefghijk',
      '+20 1012345678 ; drop',
      '01012345678x',
    ])
      expect(toE164(v), v).toBeNull();
  });
  test('the SMS code is six digits in any digit script', () => {
    expect(toOtpCode('123456')).toBe('123456');
    expect(toOtpCode('١٢٣ ٤٥٦')).toBe('123456');
    for (const v of ['', '12345', '1234567', '12345a']) expect(toOtpCode(v), v).toBeNull();
  });
  test('the masked number hides the middle digits', () => {
    expect(maskPhone('+201012345678')).toBe('+20101••••678');
  });
});

test.describe('where to go after sign-in', () => {
  test('a path on this site is kept', () => {
    expect(safeNext('/jobs/abc/apply')).toBe('/jobs/abc/apply');
    expect(safeNext('/me/applications?applied=1')).toBe('/me/applications?applied=1');
  });
  test('another site, protocol tricks and control characters fall back', () => {
    for (const v of [
      '//evil.test',
      'https://evil.test',
      'javascript:alert(1)',
      '/\\evil.test',
      'jobs',
      '',
      undefined,
      null,
      '/a\nb',
      `/${'a'.repeat(400)}`,
    ]) {
      expect(safeNext(v as string | null | undefined), String(v)).toBe('/me/applications');
    }
    expect(safeNext(['/jobs', '//x'])).toBe('/jobs');
  });
});

test.describe('labels', () => {
  test('work days read in Arabic, Sunday first', () => {
    expect(workDaysLabel([4, 0, 1])).toBe('الأحد، الإثنين، الخميس');
  });
  test('dates use the Cairo calendar day', () => {
    expect(dateLabel('2026-12-05T22:30:00.000Z')).toContain('٦'); // already 6 December in Cairo (UTC+2)
    expect(dateLabel(null)).toBeNull();
  });
  test('a number in a sentence is written in the digits of its language', () => {
    expect(translator('ar', {})('سؤال {n} من {all}', { n: 3, all: 12 })).toBe('سؤال ٣ من ١٢');
    expect(translator('en', { 'سؤال {n}': 'Question {n}' })('سؤال {n}', { n: 3 })).toBe('Question 3');
    // a code, a year or a phone number comes as text and stays as it was written
    expect(translator('ar', {})('رقم {id}', { id: 'A-12' })).toBe('رقم A-12');
  });
  test('a number written inside an Arabic sentence is in Arabic digits, and what is typed in Latin stays', () => {
    const ar = translator('ar', {});
    expect(ar('خطة التعلم (3 مخرجات على الأقل)')).toBe('خطة التعلم (٣ مخرجات على الأقل)');
    expect(ar('تقييمات يوم 30 و60 و90 بتتجدول.')).toBe('تقييمات يوم ٣٠ و٦٠ و٩٠ بتتجدول.');
    expect(ar('ساعات الأسبوع لازم تكون من 1 لـ 84.')).toBe('ساعات الأسبوع لازم تكون من ١ لـ ٨٤.');
    for (const same of [
      'اكتب رقم موبايل مصري صح، زي 01012345678.',
      'اكتب سنة تأسيس صح، زي 2015.',
      'اكتب تاريخ بداية الشغل بالشكل ده: 2026-12-20.',
      'name@example.com أو 01012345678',
    ])
      expect(ar(same)).toBe(same);
    expect(ar('شركة {name}', { name: 'فرع 2' })).toBe('شركة فرع 2');
  });
  test('an hour of the day reads the way people say it', () => {
    const en = { lang: 'en' as const, t: translator('en', {}) };
    expect(hourLabel('09:00')).toMatch(/^٩:٠٠\s*ص$/);
    expect(hourLabel('17:30')).toMatch(/^٥:٣٠\s*م$/);
    expect(hourLabel('17:30', en)).toMatch(/^5:30\s*pm$/i);
    expect(hourLabel('late', en)).toBe('late');
  });
  test('one and two applicants have words of their own, and the plural stops at ten', () => {
    expect([0, 1, 2, 3, 10, 11, 20].map((n) => applicantsLabel(n))).toEqual([
      '٠ متقدم',
      'متقدم واحد',
      'متقدمين اتنين',
      '٣ متقدمين',
      '١٠ متقدمين',
      '١١ متقدم',
      '٢٠ متقدم',
    ]);
  });
});

test.describe('SMS-link helpers', () => {
  test('a proposed time is shown in Cairo time with Arabic digits, winter and summer', () => {
    // 15:00 UTC is 17:00 in Cairo in December (UTC+2) and 18:00 in July (UTC+3); 2026-12-13 is a Sunday.
    const winter = slotLabel({ start: '2026-12-13T15:00:00Z', end: '2026-12-13T16:00:00Z' });
    expect(winter).toContain('الأحد');
    expect(winter).toMatch(/من\s*٥:٠٠\s*م\s*إلى\s*٦:٠٠\s*م/);
    expect(slotLabel({ start: '2026-07-13T15:00:00Z', end: '2026-07-13T16:00:00Z' })).toMatch(/من\s*٦:٠٠\s*م\s*إلى\s*٧:٠٠\s*م/);
    expect(winter).not.toMatch(/[0-9]/);
  });
  test('a date and time label, and nothing for a missing one', () => {
    expect(candidateDateTimeLabel('2026-12-13T07:30:00Z')).toMatch(/٩:٣٠\s*ص/);
    expect(candidateDateTimeLabel(null)).toBeNull();
  });
  test('only 43 characters of base64url can be a link token', () => {
    expect(isLinkToken('A'.repeat(43))).toBe(true);
    expect(isLinkToken('a-b_'.repeat(10) + 'abc')).toBe(true);
    for (const v of ['', 'A'.repeat(42), 'A'.repeat(44), 'A'.repeat(42) + '/', 'A'.repeat(42) + '.', '../'.padEnd(43, 'A'), ' '.repeat(43)])
      expect(isLinkToken(v), JSON.stringify(v)).toBe(false);
  });
});

test.describe('Cairo time and the job form rules', () => {
  test('a Cairo wall-clock time becomes the exact moment, winter and summer', () => {
    expect(cairoLocalToIso('2026-12-20T14:30')).toBe('2026-12-20T12:30:00.000Z'); // UTC+2
    expect(cairoLocalToIso('2026-07-01T14:30')).toBe('2026-07-01T11:30:00.000Z'); // UTC+3 (summer time)
    expect(cairoLocalToIso('not a date')).toBeNull();
  });
  test('Arabic digits are read as numbers', () => {
    expect(toAsciiDigits('٨٠٠٠')).toBe('8000');
    expect(toAsciiDigits('۱۲٫۵')).toBe('12.5');
  });
  test('the job form rules are the API rules', () => {
    const base = {
      category: 'sales',
      title: 'مندوب',
      description: 'وصف',
      city: 'القاهرة',
      employment_type: 'full_time',
      workplace: 'onsite',
      work_days: ['0', '1'],
      weekly_hours: '40',
      salary_min: '8000',
      salary_max: '9000',
      salary_basis: 'net',
      must_1: 'خبرة',
    };
    expect(parseJobForm(base).ok).toBe(true);
    const bad = (extra: Record<string, string | string[]>) => {
      const r = parseJobForm({ ...base, ...extra });
      return r.ok ? [] : Object.keys(r.errors);
    };
    expect(bad({ salary_max: '100' })).toContain('salary_max');
    expect(bad({ weekly_hours: '100' })).toContain('weekly_hours');
    expect(bad({ work_days: [] })).toContain('work_days');
    expect(bad({ start_time: '09:00' })).toContain('times');
    expect(bad({ shortlist_size: '51' })).toContain('shortlist_size');
    expect(bad({ q_1_prompt: 'سؤال', q_1_type: 'choice', q_1_options: 'واحد' })).toContain('q_1');
    expect(bad({ title: 'ع'.repeat(121) })).toContain('title');
  });
});

test.describe('why an application was refused', () => {
  const t = (k: string) => k;
  const problem = (code: string, missing: string[] = []) => ({ status: 422, code, message_ar: 'نص من الـ API', problem_ids: [], missing });
  test('each reason says what is wrong and points at the page that fixes it', () => {
    const profile = refusalToast(problem('profile_incomplete', ['city', 'skills_or_experience']), t, 'job-1');
    expect(profile.items).toEqual(['المدينة', 'مهارة واحدة أو خبرة على الأقل']);
    expect(profile.action?.href).toBe('/me/profile/edit?tab=general&back=%2Fjobs%2Fjob-1%2Fapply');
    expect(refusalToast(problem('profile_incomplete', ['skills_or_experience']), t, 'job-1').action?.href).toContain('tab=skills');
    expect(refusalToast(problem('cv_required'), t, 'job-1').action?.href).toContain('tab=cv');
    expect(refusalToast(problem('weekly_application_limit_reached'), t, 'job-1').message).toContain('السبت');
    expect(refusalToast(problem('already_applied'), t, 'job-1').action?.href).toBe('/me/applications');
    expect(refusalToast(problem('job_not_open'), t, 'job-1').action?.href).toBe('/jobs');
    expect(refusalToast(problem('policy_version_not_current'), t, 'job-1').action?.label).toBe('حدث الصفحة');
  });
  test('a reason it does not know keeps the API wording and offers no button', () => {
    const other = refusalToast(problem('something_new'), t, 'job-1');
    expect(other.message).toBe('نص من الـ API');
    expect(other.action).toBeUndefined();
  });
});

test.describe('how long a job has been up', () => {
  test('hours on the first day, then days and months, with the Arabic forms for one, two and many', () => {
    const now = Date.parse('2026-12-22T12:00:00Z');
    const said = (hours: number) =>
      postedAgo(new Date(now - hours * 3_600_000).toISOString(), { t: (ar, v) => ar.replace('{n}', String(v?.n)), lang: 'ar' }, now);
    expect(said(0.5)).toBe('اتنشرت من شوية');
    expect(said(2)).toBe('اتنشرت من ساعتين');
    expect(said(5)).toBe('اتنشرت من ٥ ساعات');
    expect(said(23)).toBe('اتنشرت من ٢٣ ساعة');
    expect(said(30)).toBe('اتنشرت من يوم');
    expect(said(48)).toBe('اتنشرت من يومين');
    expect(said(24 * 4)).toBe('اتنشرت من ٤ أيام');
    expect(said(24 * 15)).toBe('اتنشرت من ١٥ يوم');
    expect(said(24 * 65)).toBe('اتنشرت من شهرين');
    expect(postedAgo(null, { t: (ar) => ar, lang: 'ar' })).toBeNull();
  });
});

test('work experience goes newest first: still going, then by the end, then by the start', () => {
  const jobs = [
    { name: 'reservation', from: '2025-12', to: '2025-12' },
    { name: 'craft center', from: '2025-09', to: '2025-12' },
    { name: 'data entry', from: '2024-12', to: '2025-12' },
    { name: 'still going', from: '2020-01', to: '' },
    { name: 'sales', from: '2023-12', to: '2026-05' },
  ];
  expect(jobs.sort(newestFirst).map((j) => j.name)).toEqual(['still going', 'sales', 'reservation', 'craft center', 'data entry']);
});

test('time worked counts both end months, and jobs held at once count once', () => {
  const now = new Date('2026-12-24T00:00:00Z');
  expect(monthsWorked([{ from: '2025-12', to: '2025-12' }], now)).toBe(1);
  expect(monthsWorked([{ from: '2026-10', to: '' }], now)).toBe(3);
  expect(
    monthsWorked(
      [
        { from: '2023-12', to: '2026-05' },
        { from: '2024-12', to: '2025-12' },
      ],
      now,
    ),
  ).toBe(30);
  expect(monthsWorked([{ from: '2027-03' }, { from: 'قريب' }, { from: '2025-05', to: '2025-01' }], now)).toBe(0);
  const said = (months: number) =>
    lengthLabel(months, { t: (ar, v) => ar.replace(/\{(\w+)\}/g, (_all, key: string) => String(v?.[key])), lang: 'ar' });
  expect([0, 1, 12, 26, 30, 47, 132].map(said)).toEqual([null, 'شهر', 'سنة', 'سنتين وشهرين', 'سنتين و٦ شهور', '٣ سنين و١١ شهر', '١١ سنة']);
});
