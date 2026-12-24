// The admin's companies and applicants screens, against the stand-in API (e2e/fake-api.mjs).
import { expect, test, type Page } from '@playwright/test';

const adminOf = (project: string) => (project === 'desktop' ? 'admin2@example.test' : 'admin@example.test');

async function signIn(page: Page, email: string) {
  await page.goto('/admin/login');
  await page.getByLabel('الإيميل').fill(email);
  await page.getByLabel('الباسورد').fill('Passw0rd!');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL(/\/admin$/);
}

test.describe('E70-E72 admin: companies and applicants', () => {
  test('E70 the companies page filters by verification and shows jobs and applicants per company', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/companies');
    const row = page.getByRole('listitem').filter({ hasText: 'شركة مستنية توثيق' });
    await expect(row).toContainText(/[2٢]/);
    await expect(row).toContainText(/[3٣]/);
    await page.getByRole('link', { name: 'موثقة', exact: true }).click();
    await expect(page.getByText('مفيش شركات بالبحث ده.')).toBeVisible();
    await page.getByRole('link', { name: 'غير موثقة' }).click();
    await expect(page.getByRole('link', { name: 'شركة مستنية توثيق' })).toBeVisible();
  });
  test('E71 a company page lists its jobs with applicant counts, and a job lists who applied', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/companies');
    await page.getByRole('link', { name: 'شركة مستنية توثيق' }).click();
    await expect(page.getByRole('link', { name: 'مندوب مبيعات' })).toBeVisible();
    await expect(page.getByText('كاشير')).toBeVisible();
    await expect(page.locator('summary', { hasText: 'أوقف الشركة' })).toBeVisible();
    await page.getByRole('link', { name: 'مندوب مبيعات' }).click();
    const profile = '/admin/browse/applicants/74000000-0000-4000-8000-000000000001?job=72000000-0000-4000-8000-000000000001';
    await expect(page.getByRole('link', { name: 'منى سامي', exact: true })).toHaveAttribute('href', profile);
    await page.getByRole('link', { name: 'افتح بروفايل منى سامي' }).click();
    await expect(page).toHaveURL(profile);
    await expect(page.getByRole('heading', { name: 'منى سامي' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'الخبرات' })).toBeVisible();
    await page.getByRole('link', { name: 'رجوع لمتقدمين مندوب مبيعات' }).click();
    await expect(page).toHaveURL(/\/jobs\/72000000-0000-4000-8000-000000000001$/);
  });
  test('E72 the applicants page opens a profile with the jobs the person applied to', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/applicants');
    await expect(page.getByText(/^[2٢] وظيفة$/)).toBeVisible();
    await page.getByRole('link', { name: 'منى سامي' }).click();
    await expect(page.getByRole('heading', { name: 'الوظايف اللي قدم عليها' })).toBeVisible();
    await expect(page.getByText(/^قدم على [2٢]، ووصل للقايمة المختصرة أو أبعد في [1١]\.$/)).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'مندوب مبيعات' }).first()).toContainText('مارس ٢٠٢٤ — لحد دلوقتي');
    await expect(page.getByRole('link', { name: 'كل المتقدمين' })).toBeVisible();
    await expect(page.getByText('إكسل')).toBeVisible();
    await expect(page.getByRole('link', { name: 'شركة مستنية توثيق' }).first()).toBeVisible();
  });
});
