import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page, email: string) {
  await page.goto('/admin/login');
  await page.getByLabel('الإيميل').fill(email);
  await page.getByLabel('الباسورد').fill('Passw0rd!');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL(/\/admin$/);
}

test('PK the admin makes a plan from the side menu', async ({ page }, info) => {
  await signIn(page, info.project.name === 'desktop' ? 'admin@example.test' : 'admin2@example.test');
  await page.getByRole('link', { name: 'الباقات' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'الباقات' })).toBeVisible();
  const fresh = page.locator('section[aria-labelledby="new-plan"]');
  const name = `Gold ${info.project.name}`;
  await fresh.getByLabel('اسم الباقة').fill(name);
  await fresh.getByLabel('السعر بالجنيه').fill('2500');
  await fresh.getByLabel('عدد إعلانات الوظايف').fill('5');
  await fresh.getByRole('button', { name: 'اعمل الباقة' }).click();
  await expect(page.getByRole('status')).toContainText('اتسجّل');
  await expect(page.getByRole('list', { name: 'الباقات' }).getByRole('heading', { name })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
