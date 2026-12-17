import { expect, test } from '@playwright/test';

test('the company name on a job card opens that company page, with its open jobs', async ({ page }) => {
  await page.goto('/jobs');
  const link = page.locator('.card-job a.company-link').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/jobs\/[^/]+\/company$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: /الوظايف المفتوحة/ })).toBeVisible();
});
