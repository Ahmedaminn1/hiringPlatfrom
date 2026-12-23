import { expect, test, type Page } from '@playwright/test';

const digits = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0');

async function signIn(page: Page, number: string, next: string) {
  await page.goto(`/login?new=1&next=${encodeURIComponent(next)}`);
  await page.getByLabel('رقم الموبايل').fill(number);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

test('a candidate adds a profile photo, sees it in the header, and removes it', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=general');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');

  // a file that is not an image is refused with the reason
  await page.getByLabel('ارفع صورة').setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 x') });
  await page.getByRole('button', { name: 'احفظ الصورة' }).click();
  await expect(page.locator('p.error[role=alert]')).toContainText('PNG');

  await page.getByLabel('ارفع صورة').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'احفظ الصورة' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'الصورة اتحفظت' })).toBeVisible();

  await page.goto('/me/profile');
  await expect(page.locator('#basic-details img')).toHaveAttribute('src', '/me/photo/file');

  await page.goto('/me/profile/edit?tab=general');
  await page.getByRole('button', { name: 'امسح الصورة' }).click();
  await expect(page.getByRole('button', { name: 'امسح الصورة' })).toHaveCount(0);
  await page.goto('/me/profile');
  await expect(page.locator('#basic-details img')).toHaveCount(0);
});

test('with a photo, the header account button is the round photo and still opens the menu', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=general');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
  await page.getByLabel('ارفع صورة').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'احفظ الصورة' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'الصورة اتحفظت' })).toBeVisible();
  await page.goto('/me/profile');
  const summary = page.locator('header .acct > summary');
  await expect(summary.locator('img.acct-photo')).toBeVisible();
  await summary.click();
  await expect(page.getByRole('link', { name: 'عروض الشغل' })).toBeVisible();
});

test('a header photo that does not load gives way to the plain account button', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=general');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
  await page.getByLabel('ارفع صورة').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'احفظ الصورة' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'الصورة اتحفظت' })).toBeVisible();
  await page.route('**/me/photo/file', (r) => r.fulfill({ status: 401 }));
  await page.goto('/me/applications');
  await expect(page.locator('header .acct > summary svg')).toBeVisible();
  await expect(page.locator('header img.acct-photo')).toHaveCount(0);
});

test('the live site moves plain http to https, where the session cookies are kept', async ({ request, baseURL }) => {
  const ask = (host: string, proto: string) =>
    request.get(`${baseURL}/jobs?q=a`, { headers: { host, 'x-forwarded-proto': proto }, maxRedirects: 0 });
  const http = await ask('wuzzafny.com', 'http');
  expect(http.status()).toBe(308);
  expect(http.headers()['location']).toBe('https://wuzzafny.com/jobs?q=a');
  expect((await ask('wuzzafny.com', 'https')).status()).toBe(200);
});
