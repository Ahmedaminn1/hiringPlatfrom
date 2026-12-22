import { expect, test } from '@playwright/test';

test('the company name on a job card opens that company page, with its open jobs', async ({ page }) => {
  await page.goto('/jobs');
  await page.locator('main article h2 a, main article a:has(h2)').first().click();
  await expect(page).toHaveURL(/\/jobs\/[^/]+$/);
  const link = page.locator('a[href$="/company"]').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/jobs\/[^/]+\/company$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'أقسام صفحة الشركة' })
    .getByRole('link', { name: /الوظايف/ })
    .click();
  await expect(page.getByRole('heading', { name: /الوظايف المفتوحة/ })).toBeVisible();
});
