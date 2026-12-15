// Job alerts by email, against the stand-in API: agree, choose fields, stop; and the unsubscribe link from the email.
import { expect, test, type Page } from '@playwright/test';

const digits = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0');
const phone = () => `010${digits(8)}`.replace(/(9999|8888|7777)$/, '1234');

async function signIn(page: Page, number: string) {
  await page.goto('/login?new=1&next=%2Fme%2Fprofile');
  await page.getByLabel('رقم الموبايل').fill(number);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

test('JA1 nothing is on until the candidate agrees; then the fields are chosen; then the alerts are stopped', async ({ page }) => {
  await signIn(page, phone());
  await page.goto('/me/profile');
  const box = page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' });
  await expect(box.getByRole('button', { name: 'فعّل التنبيهات' })).toBeVisible();
  await expect(box.getByText('بحد أقصى مرتين في الأسبوع')).toBeVisible();
  // not agreeing sends nothing: the browser refuses the form
  await box.getByRole('button', { name: 'فعّل التنبيهات' }).click();
  await expect(box.getByRole('button', { name: 'فعّل التنبيهات' })).toBeVisible();
  await box.getByLabel('موافق').check();
  await box.getByRole('button', { name: 'فعّل التنبيهات' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'فعّلنا التنبيهات' })).toBeVisible();
  const fields = page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' });
  await fields.getByLabel('مبيعات').check();
  await fields.getByRole('button', { name: 'احفظ المجالات' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'حفظنا المجالات' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' }).getByLabel('مبيعات')).toBeChecked();
  await page.getByRole('button', { name: 'وقّف التنبيهات' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'وقّفنا التنبيهات' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'فعّل التنبيهات' })).toBeVisible();
});

test('JA2 an account with no email is told to add one first', async ({ page }) => {
  await signIn(page, `010${digits(4)}8888`.slice(0, 11));
  await page.goto('/me/profile');
  await expect(page.getByText('ضيف إيميل لحسابك الأول')).toBeVisible();
});

test('JA3 the unsubscribe link needs a click, works with a good signature, and says so for a bad one', async ({ page }) => {
  const c = '11111111-1111-4111-8111-111111111111';
  await page.goto(`/alerts/unsubscribe?c=${c}&s=${'a'.repeat(64)}`);
  await expect(page.getByText('عايز توقّف تنبيهات الوظايف')).toBeVisible();
  await page.getByRole('button', { name: 'أيوه، وقّفها' }).click();
  await expect(page.getByRole('status')).toContainText('وقّفنا التنبيهات');
  await page.goto(`/alerts/unsubscribe?c=${c}&s=${'b'.repeat(64)}`);
  await page.getByRole('button', { name: 'أيوه، وقّفها' }).click();
  await expect(page.getByText('اللينك مش صالح')).toBeVisible();
});
