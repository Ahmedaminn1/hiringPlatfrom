// Similar jobs on a job page, and the company's public page that opens from the company name.
import { expect, test } from '@playwright/test';

test('SC1 a job page offers similar jobs and never lists the job itself', async ({ page }) => {
  await page.goto('/jobs/synthetic-1');
  const similar = page.getByRole('region', { name: 'وظايف مشابهة' });
  await expect(similar.getByRole('link', { name: 'مصمم تجريبي' })).toBeVisible();
  await expect(similar.getByRole('link', { name: 'مندوب مبيعات تجريبي' })).toHaveCount(0);
});

test('SC2 the company name opens its public page with its open jobs; a confidential job has no company link', async ({ page }) => {
  await page.goto('/jobs/synthetic-1');
  await page.getByRole('link', { name: 'شركة تجريبية' }).first().click();
  await expect(page).toHaveURL(/\/jobs\/synthetic-1\/company$/);
  await expect(page.getByRole('heading', { level: 1, name: 'شركة تجريبية' })).toBeVisible();
  await expect(page.getByText('شركة موثّقة')).toBeVisible();
  await page
    .getByRole('navigation', { name: 'أقسام صفحة الشركة' })
    .getByRole('link', { name: /الوظايف/ })
    .click();
  await expect(page.getByRole('list', { name: 'الوظايف المفتوحة' }).getByRole('link', { name: 'مندوب مبيعات تجريبي' })).toBeVisible();
  await page.goto('/jobs/synthetic-2');
  await expect(page.locator('a[href$="/company"]')).toHaveCount(0);
  const res = await page.goto('/jobs/synthetic-2/company');
  expect(res?.status()).toBe(404);
});
