import { expect, test } from '@playwright/test';

test('the language switch turns the page English (left to right) and back to Arabic', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  await page.getByRole('button', { name: 'Switch to English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Apply for your next job');
  await expect(page.getByRole('link', { name: 'Jobs', exact: true }).first()).toBeVisible();

  // The choice is remembered on the next page.
  await page.getByRole('link', { name: 'Jobs', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Open jobs');

  await page.getByRole('button', { name: 'التبديل إلى العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('الوظايف المتاحة');
});

test('an unknown language cookie falls back to Arabic', async ({ page, context }) => {
  await context.addCookies([{ name: 'lang', value: 'fr', url: 'http://localhost:3100' }]);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
});

test('the employer and admin sign-in pages are English too', async ({ page, context }) => {
  await context.addCookies([{ name: 'lang', value: 'en', url: 'http://127.0.0.1:3100' }]);
  await page.goto('/employer/login');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Employer sign-in');
  await page.goto('/admin/login');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Admin sign-in');
});
