// Job alerts by email, against the stand-in API: agree, then one switch to stop; and the unsubscribe link from the email.
import { expect, test, type Page } from '@playwright/test';
import { holdPixel, pixelEvents } from './pixel-events';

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

test('JA1 nothing is on until the candidate agrees; then there is no field list, only a stop button', async ({ page }) => {
  await signIn(page, phone());
  await page.goto('/me/saved');
  const box = page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' });
  await expect(box.getByRole('button', { name: 'فعل التنبيهات' })).toBeVisible();
  await expect(box.getByText('بحد أقصى إيميل في الساعة')).toBeVisible();
  // not agreeing sends nothing: the browser refuses the form
  await box.getByRole('button', { name: 'فعل التنبيهات' }).click();
  await expect(box.getByRole('button', { name: 'فعل التنبيهات' })).toBeVisible();
  await box.getByLabel('موافق').check();
  await box.getByRole('button', { name: 'فعل التنبيهات' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'فعلنا التنبيهات' })).toBeVisible();
  const on = page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' });
  await expect(on.getByText('هنبعتلك إيميل لما تنزل وظيفة جديدة تناسب مدينتك')).toBeVisible();
  await expect(on.getByRole('checkbox')).toHaveCount(0);
  await page.getByRole('button', { name: 'وقف التنبيهات' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'وقفنا التنبيهات' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'فعل التنبيهات' })).toBeVisible();
});

test('JA2 an account with no email is told to add one first', async ({ page }) => {
  await signIn(page, `010${digits(4)}8888`.slice(0, 11));
  await page.goto('/me/saved');
  await expect(page.getByText('ضيف إيميل لحسابك الأول')).toBeVisible();
});

test('JA3 the unsubscribe link needs a click, works with a good signature, and says so for a bad one', async ({ page }) => {
  const c = '11111111-1111-4111-8111-111111111111';
  await page.goto(`/alerts/unsubscribe?c=${c}&s=${'a'.repeat(64)}`);
  await expect(page.getByText('عايز توقف تنبيهات الوظايف')).toBeVisible();
  await page.getByRole('button', { name: 'أيوه، وقفها' }).click();
  await expect(page.getByRole('status')).toContainText('وقفنا التنبيهات');
  await page.goto(`/alerts/unsubscribe?c=${c}&s=${'b'.repeat(64)}`);
  await page.getByRole('button', { name: 'أيوه، وقفها' }).click();
  await expect(page.getByText('اللينك مش صالح')).toBeVisible();
});

test('JA4 the field is chosen while making the account, and the emails are turned on there', async ({ page }) => {
  await holdPixel(page);
  // 98000: the stand-in API has no account for this number yet.
  await signIn(page, `01098000${digits(3)}`);
  await page.goto('/me/account?next=%2Fme%2Fsaved');
  await page.getByLabel('الاسم').fill('سارة تجريبي');
  await page.getByLabel('الإيميل').fill(`ja${digits(8)}@example.com`);
  await page.getByLabel(/^الباسورد \(/).fill('correct-horse-9');
  await page.getByLabel('اكتب الباسورد تاني').fill('correct-horse-9');
  await page.getByLabel('مجال شغلك').selectOption('design');
  await page.getByLabel('ابعتلي وظايف مجالي أول ما تنزل').check();
  await page.getByRole('button', { name: 'اعمل الحساب' }).click();
  await expect(page).toHaveURL(/\/me\/saved$/);
  const box = page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' });
  await expect(box.getByLabel('مجال شغلك')).toHaveValue('design');
  await expect(box.getByRole('button', { name: 'وقف التنبيهات' })).toBeVisible();
  await box.getByLabel('مجال شغلك').selectOption('sales');
  await box.getByRole('button', { name: 'احفظ المجال' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'حفظنا مجالك' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'تنبيهات الوظايف على الإيميل' }).getByLabel('مجال شغلك')).toHaveValue('sales');
  await page.goto('/jobs');
  await expect.poll(() => pixelEvents(page)).toContain('CompleteRegistration');
});
