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
  await expect(page.locator('img.profile-avatar')).toHaveAttribute('src', '/me/photo/file');

  await page.goto('/me/profile/edit?tab=general');
  await page.getByRole('button', { name: 'امسح الصورة' }).click();
  await expect(page.getByRole('button', { name: 'امسح الصورة' })).toHaveCount(0);
  await page.goto('/me/profile');
  await expect(page.locator('img.profile-avatar')).toHaveCount(0);
});

test('with a photo, the header account button is the round photo and still opens the menu', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=general');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
  await page.getByLabel('ارفع صورة').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'احفظ الصورة' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'الصورة اتحفظت' })).toBeVisible();
  await page.goto('/me/profile');
  const summary = page.locator('header.site .acct > summary');
  await expect(summary.locator('img.acct-photo')).toBeVisible();
  await summary.click();
  await expect(page.getByRole('link', { name: 'عروض الشغل' })).toBeVisible();
});
