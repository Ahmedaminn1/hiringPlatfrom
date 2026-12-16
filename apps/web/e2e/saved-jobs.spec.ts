// Saved jobs and sharing, against the stand-in API: save from a job page, find it in the list, remove it; a visitor is sent to sign in.
import { expect, test, type Page } from '@playwright/test';

const digits = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0');
const phone = () => `010${digits(8)}`.replace(/(9999|8888|7777)$/, '1234');

async function signIn(page: Page, next: string) {
  await page.goto(`/login?new=1&next=${encodeURIComponent(next)}`);
  await page.getByLabel('رقم الموبايل').fill(phone());
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

test('SJ1 a job page offers sharing on WhatsApp and copying the link', async ({ page }) => {
  await page.goto('/jobs/synthetic-1');
  const group = page.getByRole('group', { name: 'مشاركة الوظيفة' });
  await expect(group.getByRole('link', { name: 'شارك على واتساب' })).toBeVisible();
  await expect(group.getByRole('button', { name: /انسخ اللينك/ })).toBeVisible();
});

test('SJ2 a visitor who presses save is sent to sign in and comes back to the job', async ({ page }) => {
  await page.goto('/jobs/synthetic-1');
  await page.getByRole('button', { name: 'احفظ الوظيفة' }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fjobs%2Fsynthetic-1/);
});

test('SJ3 a candidate saves a job, finds it in the saved list, and removes it', async ({ page }) => {
  await signIn(page, '/jobs/synthetic-1');
  await page.goto('/jobs/synthetic-1');
  await page.getByRole('button', { name: 'احفظ الوظيفة' }).click();
  await expect(page.getByRole('button', { name: /محفوظة/ })).toBeVisible();
  await page.goto('/me/saved');
  await expect(page.getByRole('link', { name: 'مندوب مبيعات تجريبي' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.getByRole('button', { name: /محفوظة/ }).click();
  await expect(page.getByText('لسه ما حفظتش وظايف')).toBeVisible();
});
