// The new employee's documents (docs/phase-4/BATCH-17-EMPLOYEE-DOCUMENTS.md), against the stand-in API.
import { expect, test } from '@playwright/test';

test('E92 a new employee uploads a document from their account', async ({ page }, info) => {
  await page.goto('/login?new=1&next=%2Fme%2Fonboarding');
  await page.getByLabel('رقم الموبايل').fill(`0101${info.project.name === 'desktop' ? 2 : 1}880000`);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page.getByRole('heading', { name: 'صورة البطاقة' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.locator('input[type=file]').setInputFiles({ name: 'id.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
  await page.getByRole('button', { name: 'ارفع' }).click();
  await expect(page.getByText('مستني المراجعة')).toBeVisible();
});

test('E95 a candidate uploads, replaces and deletes their CV', async ({ page }, info) => {
  await page.goto('/login?new=1&next=%2Fme%2Fprofile%2Fedit%3Ftab%3Dcv');
  await page.getByLabel('رقم الموبايل').fill(`0101${info.project.name === 'desktop' ? 2 : 1}990000`);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page.getByText('لسه ما رفعتش')).toBeVisible();
  await page.getByLabel(/ارفعها/).setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
  await page.getByRole('button', { name: 'ارفع', exact: true }).click();
  await expect(page.getByText('مرفوعة', { exact: true })).toBeVisible();
  await expect(page.getByText('cv.pdf')).toBeVisible();
  await page.getByRole('button', { name: 'امسح السيرة' }).click();
  await expect(page.getByText('لسه ما رفعتش')).toBeVisible();
});

test('E96 no CV, no application: the apply page asks for it first and brings the candidate back', async ({ page }, info) => {
  await page.goto('/login?new=1&next=%2Fjobs%2Fsynthetic-1%2Fapply');
  await page.getByLabel('رقم الموبايل').fill(`0101${info.project.name === 'desktop' ? 2 : 1}990001`);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await expect(page.getByRole('heading', { name: 'قبل ما تقدّم: ارفع سيرتك الذاتية' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'قدّم' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.getByLabel(/ارفعها/).setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
  await page.getByRole('button', { name: 'ارفع', exact: true }).click();
  await expect(page).toHaveURL(/\/jobs\/synthetic-1\/apply$/);
  await expect(page.getByRole('heading', { name: /التقديم على/ })).toBeVisible();
});
