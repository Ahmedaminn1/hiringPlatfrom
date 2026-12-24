// The candidate's path, against the stand-in API (e2e/fake-api.mjs): sign in, read a job, apply, follow the application, withdraw.
// Each test uses its own phone number, so tests run in parallel without sharing state.
import { expect, test, type Page } from '@playwright/test';
import { holdPixel, pixelEvents } from './pixel-events';

const digits = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0');
// 11 digits starting 010. A suffix pins the last digits (8888 = already applied, 9999 = quota used up, 7777 = too many code requests,
// 6666 = a profile without a city or any skill).
function phone(suffix = ''): string {
  for (;;) {
    const n = `010${digits(8 - suffix.length)}${suffix}`;
    if (suffix || !/(9999|8888|7777|6666)$/.test(n)) return n;
  }
}

async function signIn(page: Page, number: string, next?: string) {
  await page.goto(next ? `/login?new=1&next=${encodeURIComponent(next)}` : '/login?new=1');
  await page.getByLabel('رقم الموبايل').fill(number);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  // The session is set when the server answers: wait for it before a test reads or changes cookies.
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

test.describe('sign-in', () => {
  test('phone, code, then the page the visitor came for', async ({ page }) => {
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    await expect(page).toHaveURL(/\/jobs\/synthetic-1\/apply$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مندوب مبيعات تجريبي');
  });

  test('the session is in httpOnly cookies that page scripts cannot read', async ({ page, context }) => {
    await signIn(page, phone());
    await expect(page).toHaveURL(/\/me\/applications$/);
    const cookies = await context.cookies();
    for (const name of ['hp_at', 'hp_rt'])
      expect(
        cookies.find((c) => c.name === name),
        name,
      ).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
    expect(await page.evaluate(() => document.cookie)).not.toMatch(/hp_(at|rt)/);
    const html = await page.content();
    expect(html).not.toContain('at-+20');
  });

  test('a wrong code is explained and the number is kept for another try', async ({ page }) => {
    await page.goto('/login?new=1');
    await page.getByLabel('رقم الموبايل').fill(phone());
    await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
    await page.getByLabel('كود التحقق').fill('000000');
    await page.getByRole('button', { name: 'دخول' }).click();
    await expect(page.locator('p.error')).toContainText('الكود مش صح');
    await expect(page.getByLabel('كود التحقق')).toBeVisible();
  });

  test('a bad number is refused before anything is sent; too many requests shows the API message', async ({ page }) => {
    await page.goto('/login?new=1');
    await page.getByLabel('رقم الموبايل').fill('12345');
    await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
    await expect(page.locator('p.error')).toContainText('الرقم مش مظبوط');
    await expect(page.getByLabel('رقم الموبايل')).toHaveValue('12345'); // kept, to be corrected
    await page.getByLabel('رقم الموبايل').fill(phone('7777'));
    await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
    await expect(page.locator('p.error')).toContainText('طلبات كتير');
    await expect(page.getByLabel('رقم الموبايل')).toHaveValue(/7777$/);
  });

  test('a code that could not be sent is said on the spot, with the number kept', async ({ page }) => {
    await page.goto('/login?new=1');
    await page.getByLabel('رقم الموبايل').fill(phone('5030'));
    await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
    await expect(page.locator('p.error')).toContainText('مقدرناش نبعت الكود');
    await expect(page.getByLabel('رقم الموبايل')).toHaveValue(/5030$/);
  });

  test('another code can be asked for after a minute, and the wait starts again', async ({ page }) => {
    await page.clock.install();
    await page.goto('/login?new=1');
    await page.getByLabel('رقم الموبايل').fill(phone());
    await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
    const resend = page.getByRole('button', { name: /^ابعت الكود تاني/ });
    await expect(resend).toBeDisabled();
    await page.clock.runFor(61_000);
    await expect(resend).toBeEnabled();
    await resend.click();
    await expect(resend).toBeDisabled();
    await expect(page.getByLabel('كود التحقق')).toBeVisible();
  });

  test('the page says the code is on WhatsApp', async ({ page }) => {
    await page.goto('/login?new=1');
    await expect(page.getByText('هنبعتلك كود على واتساب الرقم ده')).toBeVisible();
    await page.getByLabel('رقم الموبايل').fill(phone());
    await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
    await expect(page.locator('#code-hint')).toContainText('على واتساب');
  });

  test('"after sign-in" never leaves the site', async ({ page }) => {
    await signIn(page, phone(), '//evil.test/x');
    await expect(page).toHaveURL(/\/me\/applications$/);
    expect(new URL(page.url()).hostname).not.toContain('evil');
  });

  test('a page that needs sign-in sends a visitor to the login and back', async ({ page }) => {
    await page.goto('/me/applications');
    await expect(page).toHaveURL(/\/login\?next=%2Fme%2Fapplications$/);
  });

  test('an expired access token is renewed with the refresh token without asking again', async ({ page, context }) => {
    await signIn(page, phone());
    await context.clearCookies({ name: 'hp_at' });
    await page.goto('/me/applications');
    await expect(page).toHaveURL(/\/me\/applications$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('طلباتي');
    expect((await context.cookies()).some((c) => c.name === 'hp_at')).toBe(true);
  });

  test('a refresh token the API refuses ends the session', async ({ page, context }) => {
    await signIn(page, phone());
    await context.clearCookies({ name: 'hp_at' });
    await context.addCookies([{ name: 'hp_rt', value: 'garbage', url: new URL(page.url()).origin, httpOnly: true }]);
    await page.goto('/me/applications');
    await expect(page).toHaveURL(/\/login\?next=/);
    expect((await context.cookies()).some((c) => c.name === 'hp_rt')).toBe(false);
  });

  test('logout clears the session', async ({ page, context }) => {
    await signIn(page, phone());
    await page.getByRole('button', { name: 'خروج' }).click();
    await expect(page).toHaveURL(/\/$/);
    expect((await context.cookies()).filter((c) => c.name.startsWith('hp_'))).toEqual([]);
  });

  test('another site cannot sign a visitor out', async ({ page }) => {
    await signIn(page, phone());
    const r = await page.request.post('/logout', { headers: { 'sec-fetch-site': 'cross-site' }, maxRedirects: 0 });
    expect(r.status()).toBe(403);
    await page.goto('/me/applications');
    await expect(page).toHaveURL(/\/me\/applications$/);
  });
});

test.describe('job page', () => {
  test('shows the facts and never a match percentage (rule C1)', async ({ page }) => {
    await page.goto('/jobs/synthetic-1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('مندوب مبيعات تجريبي');
    await expect(page.getByText('شركة تجريبية')).toBeVisible();
    await expect(page.getByText(/٨٬?٠٠٠.*١٠٬?٠٠٠/)).toBeVisible();
    for (const d of ['الأحد', 'الإثنين', 'التلات', 'الأربع', 'الخميس']) await expect(page.getByText(d, { exact: true })).toBeVisible();
    await expect(page.getByText('خلال ٣ يوم')).toBeVisible();
    // The API sent fit_hint {match_score: 87} on purpose. Nothing of it may reach the page.
    const body = await page.locator('body').innerText();
    expect(body).not.toMatch(/87|٨٧|%|٪|مناسبة ليك|خبرة مناسبة/);
    expect(await page.content()).not.toContain('match_score');
  });
  test('a closed job and an unknown job say so', async ({ page }) => {
    await page.goto('/jobs/closed-job');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('الوظيفة دي خلصت');
    const res = await page.goto('/jobs/does-not-exist');
    expect(res?.status()).toBe(404);
  });
  test('the list links to the job and the job to the apply form', async ({ page }) => {
    await page.goto('/jobs');
    await page.getByRole('link', { name: 'مندوب مبيعات تجريبي' }).click();
    await expect(page).toHaveURL(/\/jobs\/synthetic-1$/);
    await page.getByRole('link', { name: 'قدم على الوظيفة' }).click();
    await expect(page).toHaveURL(/\/login\?next=%2Fjobs%2Fsynthetic-1%2Fapply$/);
  });
});

test.describe('apply', () => {
  test('consent is never pre-ticked and the application is not sent without it', async ({ page }) => {
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    await expect(page.getByLabel('أنا موافق على معالجة بياناتي لتقديم الطلب ده')).not.toBeChecked();
    await expect(page.getByLabel(/أوافق صراحة إن سيرتي الذاتية/)).not.toBeChecked();
    await page.getByRole('button', { name: 'ابعت الطلب' }).click();
    await expect(page.locator('.toast')).toContainText('لازم توافق');
    await expect(page).toHaveURL(/\/apply$/);
  });

  test('a refused application keeps everything that was answered', async ({ page }) => {
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    const requirement = page.getByRole('group', { name: 'خبرة سنتين في المبيعات' }).getByLabel('لأ');
    const question = page.getByRole('group', { name: 'عندك رخصة قيادة؟' }).getByLabel('أيوه');
    const text = page.getByLabel('ليه عايز الوظيفة دي؟');
    await requirement.check();
    await question.check();
    await text.fill('عشان قريبة من البيت');
    await page.getByRole('button', { name: 'ابعت الطلب' }).click(); // consent forgotten
    await expect(page.locator('.toast')).toContainText('لازم توافق');
    await expect(requirement).toBeChecked();
    await expect(question).toBeChecked();
    await expect(text).toHaveValue('عشان قريبة من البيت');
  });

  test('the CV and profile need their own explicit consent', async ({ page }) => {
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    await page.getByLabel('أنا موافق على معالجة بياناتي لتقديم الطلب ده').check();
    await page.getByRole('button', { name: 'ابعت الطلب' }).click();
    await expect(page.locator('.toast')).toContainText('سيرتك الذاتية');
  });

  test('missing answers are named and the questions are marked', async ({ page }) => {
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    await page.getByLabel('أنا موافق على معالجة بياناتي لتقديم الطلب ده').check();
    await page.getByLabel(/أوافق صراحة إن سيرتي الذاتية/).check();
    await page.getByRole('button', { name: 'ابعت الطلب' }).click();
    await expect(page.locator('.toast')).toContainText('لسه ما جاوبتش');
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(2); // the yes/no question and the requirement
  });

  test('answering "no" to a requirement does not block applying (C6); the application then shows in the list', async ({ page }) => {
    await holdPixel(page);
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    await page.getByRole('group', { name: 'خبرة سنتين في المبيعات' }).getByLabel('لأ').check();
    await page.getByRole('group', { name: 'عندك رخصة قيادة؟' }).getByLabel('أيوه').check();
    await page.getByLabel('أنا موافق على معالجة بياناتي لتقديم الطلب ده').check();
    await page.getByLabel(/أوافق صراحة إن سيرتي الذاتية/).check();
    await page.getByRole('button', { name: 'ابعت الطلب' }).click();
    await expect(page).toHaveURL(/\/me\/applications\?applied=1$/);
    await expect(page.getByRole('status')).toContainText('الطلب اتبعت');
    expect((await pixelEvents(page)).filter((e) => e === 'SubmitApplication')).toHaveLength(1);
    await expect(page.getByRole('list', { name: 'طلباتك' }).getByText('مندوب مبيعات تجريبي')).toBeVisible();
    await expect(page.getByText('حصتك الأسبوعية: ١ من ٥')).toBeVisible();
  });

  test('a profile that is not complete is named before the form, with a button to finish it and a way back', async ({ page }) => {
    await signIn(page, phone('6666'), '/jobs/synthetic-1/apply');
    await expect(page.getByRole('heading', { name: 'قبل ما تقدم: كمل ملفك' })).toBeVisible();
    const toast = page.locator('.toast');
    await expect(toast).toContainText('ملفك لسه ناقص');
    await expect(toast).toContainText('المدينة');
    await expect(toast).toContainText('مهارة واحدة أو خبرة على الأقل');
    await expect(page.getByRole('button', { name: 'ابعت الطلب' })).toHaveCount(0);
    await toast.getByRole('link', { name: 'كمل ملفك' }).click();
    await expect(page).toHaveURL(/\/me\/profile\/edit\?tab=general&back=%2Fjobs%2Fsynthetic-1%2Fapply$/);
    await page.getByRole('link', { name: '← كمل التقديم' }).click();
    await expect(page).toHaveURL(/\/jobs\/synthetic-1\/apply$/);
  });

  test('a refused application shows why in a notice that stays until it is closed', async ({ page }) => {
    await signIn(page, phone(), '/jobs/synthetic-1/apply');
    await page.getByRole('button', { name: 'ابعت الطلب' }).click();
    const toast = page.locator('.toast');
    await expect(toast).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(toast).toBeVisible();
    await toast.getByRole('button', { name: 'اقفل' }).click();
    await expect(toast).toHaveCount(0);
  });

  test('already applied and quota used up are explained, with no form', async ({ page }) => {
    await signIn(page, phone('8888'), '/jobs/synthetic-1/apply');
    await expect(page.getByText('إنت قدمت على الوظيفة دي قبل كده')).toBeVisible();
    await expect(page.getByRole('button', { name: 'ابعت الطلب' })).toHaveCount(0);
    await page.context().clearCookies();
    await signIn(page, phone('9999'), '/jobs/synthetic-2/apply');
    await expect(page.getByText(/خلصت حصتك الأسبوعية/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'ابعت الطلب' })).toHaveCount(0);
  });
});

test.describe('my applications', () => {
  test('an empty list says what to do next', async ({ page }) => {
    await signIn(page, phone());
    await expect(page.getByText('لسه ما قدمتش على أي وظيفة')).toBeVisible();
    await expect(page.getByRole('link', { name: 'شوف الوظايف' })).toBeVisible();
  });

  test('withdrawing asks first, warns that the quota does not come back, then updates the status', async ({ page }) => {
    await signIn(page, phone('8888'));
    await expect(page.getByRole('list', { name: 'طلباتك' }).locator('> li').first()).toContainText('اتبعت');
    await page.getByText('سحب الطلب', { exact: true }).click();
    await expect(page.getByText('الحصة مش هترجع')).toBeVisible();
    await page.getByRole('button', { name: 'أيوه، اسحب الطلب' }).click();
    await expect(page).toHaveURL(/withdrawn=1$/);
    await expect(page.getByText('سحبت الطلب', { exact: true })).toBeVisible();
    await expect(page.getByText('سحب الطلب', { exact: true })).toHaveCount(0);
  });
});

test.describe('candidate account', () => {
  // A phone containing 98000 has no account yet in the stand-in API.
  const newPhone = () => `01098000${digits(3)}`;
  const email = () => `cand${digits(8)}@example.com`;

  test('first time: code once, make the account, then sign in with email and password', async ({ page, context }) => {
    const number = newPhone();
    const mail = email();
    await signIn(page, number, '/jobs/synthetic-1/apply');
    await expect(page).toHaveURL(/\/me\/account\?/);
    await page.getByLabel('الاسم').fill('أحمد تجريبي');
    await page.getByLabel('الإيميل').fill(mail);
    await page.getByLabel(/^الباسورد \(/).fill('correct-horse-9');
    await page.getByLabel('اكتب الباسورد تاني').fill('correct-horse-9');
    await page.getByLabel('مجال شغلك').selectOption('sales');
    await page.getByRole('button').last().click();
    await expect(page).toHaveURL(/\/jobs\/synthetic-1\/apply$/);

    await context.clearCookies();
    await page.goto('/login');
    await page.getByLabel('الإيميل أو الموبايل').fill(mail);
    await page.getByLabel('الباسورد', { exact: true }).fill('correct-horse-9');
    await page.getByRole('button', { name: 'ادخل بحسابك' }).click();
    await expect(page).toHaveURL(/\/me\/applications$/);
  });

  test('sign in with the phone number and the password', async ({ page, context }) => {
    const number = newPhone();
    await signIn(page, number);
    await page.getByLabel('الاسم').fill('منى تجريبي');
    await page.getByLabel('الإيميل').fill(email());
    await page.getByLabel(/^الباسورد \(/).fill('correct-horse-9');
    await page.getByLabel('اكتب الباسورد تاني').fill('correct-horse-9');
    await page.getByLabel('مجال شغلك').selectOption('sales');
    await page.getByRole('button').last().click();
    await expect(page).toHaveURL(/\/me\/applications$/);
    await context.clearCookies();
    await page.goto('/login');
    await page.getByLabel('الإيميل أو الموبايل').fill(number);
    await page.getByLabel('الباسورد', { exact: true }).fill('correct-horse-9');
    await page.getByRole('button', { name: 'ادخل بحسابك' }).click();
    await expect(page).toHaveURL(/\/me\/applications$/);
  });

  test('a wrong password is explained and nothing signs in', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('الإيميل أو الموبايل').fill(email());
    await page.getByLabel('الباسورد', { exact: true }).fill('whatever-123');
    await page.getByRole('button', { name: 'ادخل بحسابك' }).click();
    await expect(page.locator('#pw-error')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});

test('a signed-in candidate has a profile menu in the header, with the CV page first and a way out', async ({ page }) => {
  await signIn(page, phone());
  await page.goto('/jobs');
  await expect(page.getByRole('link', { name: 'دخول', exact: true })).toHaveCount(0);
  await page.locator('summary', { hasText: 'ملفي' }).click();
  await page.getByRole('link', { name: /السيرة الذاتية والمعلومات/ }).click();
  await expect(page).toHaveURL(/\/me\/profile$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ملفي');
  await page.locator('summary', { hasText: 'ملفي' }).click();
  await page.getByRole('button', { name: 'خروج' }).click();
  await expect(page.getByRole('link', { name: 'دخول', exact: true })).toBeVisible();
});

test('an offer from a company shows in the profile, and the candidate answers it there', async ({ page }) => {
  await signIn(page, `01097000${digits(3)}`, '/me/offers');
  await expect(page.getByRole('heading', { name: 'مسؤول مبيعات تجريبي' })).toBeVisible();
  await expect(page.getByText('شركة تجريبية').first()).toBeVisible();
  await page.getByRole('button', { name: 'أقبل العرض' }).click();
  await expect(page.getByRole('status')).toContainText('قبلت العرض');
  await expect(page.getByRole('button', { name: 'أقبل العرض' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'عروض سابقة' })).toBeVisible();
});

test('the candidate sends a question on an open offer and gets the confirmation', async ({ page }) => {
  await signIn(page, `01097000${digits(3)}`, '/me/offers');
  await page.getByText('طلب تعديل أو استفسار').click();
  await page.getByLabel('سؤالك أو التعديل اللي عايزه').fill('ممكن نأجل البداية أسبوع؟');
  await page.getByRole('button', { name: 'ابعت للشركة' }).click();
  await expect(page.getByRole('status')).toContainText('بعتنا سؤالك للشركة');
});

test('an interview proposal shows in the profile: the candidate picks a time there, and can still decline', async ({ page }) => {
  await signIn(page, `01096000${digits(3)}`, '/me/interviews');
  await expect(page.getByRole('heading', { name: 'مقابلة: مندوب مبيعات تجريبي' })).toBeVisible();
  await expect(page.getByText('شارع التحرير')).toBeVisible();
  await page.getByRole('button', { name: 'أكد الميعاد' }).click();
  await expect(page.locator('p.error')).toContainText('اختار ميعاد');
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'أكد الميعاد' }).click();
  await expect(page.getByRole('button', { name: 'أكد الميعاد' })).toHaveCount(0);
  await expect(page.getByRole('status').first()).toContainText('الميعاد اتأكد');
  await expect(page.getByText('الميعاد المتأكد')).toBeVisible();
  await expect(page.getByText('مش هقدر أحضر')).toBeVisible();
});

test('a missed interview is answered from the profile', async ({ page }) => {
  await signIn(page, `01096001${digits(3)}`, '/me/interviews');
  await expect(page.getByRole('heading', { name: 'الشركة سجلت إنك ماحضرتش المقابلة' })).toBeVisible();
  await page.getByRole('button', { name: 'ابعت ردي' }).click();
  await expect(page.locator('p.error')).toContainText('اختار إيه اللي حصل');
  await page.getByLabel('حصلت لي ظرف طارئ').check();
  await page.getByRole('button', { name: 'ابعت ردي' }).click();
  await expect(page.getByRole('status').first()).toContainText('ردك اتسجل');
  await expect(page.getByRole('heading', { name: 'الشركة سجلت إنك ماحضرتش المقابلة' })).toHaveCount(0);
});

test('offers and interviews have their own page, with a banner on the profile and a count in the menu', async ({ page }) => {
  await signIn(page, `01097000${digits(3)}`, '/me/profile');
  await expect(page.getByText('مستنيك ردك')).toBeVisible();
  await page.locator('summary', { hasText: 'ملفي' }).click();
  await expect(page.getByRole('link', { name: /^عروض الشغل/ })).toContainText('1');
  await expect(page.getByRole('link', { name: /^المقابلات/ })).toBeVisible();
  await page.goto('/me/offers');
  await expect(page.getByRole('heading', { name: /^عروض الشغل/ })).toBeVisible();
  await page.goto('/me/interviews');
  await expect(page.getByRole('heading', { name: /^المقابلات/ })).toBeVisible();
  await expect(page.getByText('لسه مفيش مقابلات مستنية ردك')).toBeVisible();
});

test('a candidate with nothing waiting sees the two sections empty, not missing', async ({ page }) => {
  await signIn(page, phone(), '/me/offers');
  await expect(page.getByText('لسه مفيش عروض مستنية ردك')).toBeVisible();
  await page.goto('/me/interviews');
  await expect(page.getByText('لسه مفيش مقابلات مستنية ردك')).toBeVisible();
});

test.describe('front page tracker', () => {
  test('signed out it is empty and invents no job; after applying it shows the latest application', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('تابع طلباتك هنا')).toBeVisible();
    await expect(page.getByText('متابعة الطلب')).toHaveCount(0);
    await signIn(page, phone('8888'), '/');
    await expect(
      page
        .locator('.pro-apps')
        .getByRole('link', { name: /مندوب مبيعات تجريبي/ })
        .first(),
    ).toBeVisible();
    await expect(page.getByText('تابع طلباتك هنا')).toHaveCount(0);
  });
});
