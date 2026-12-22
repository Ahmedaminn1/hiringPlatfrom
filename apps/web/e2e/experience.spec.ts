import { expect, test, type Page } from '@playwright/test';

const digits = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0');

async function signIn(page: Page, number: string, next: string) {
  await page.goto(`/login?new=1&next=${encodeURIComponent(next)}`);
  await page.getByLabel('رقم الموبايل').fill(number);
  await page.getByRole('button', { name: 'ابعتلي الكود' }).click();
  await page.getByLabel('كود التحقق').fill('123456');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'));
}

test('a candidate adds, edits and deletes a work experience from the edit page', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=experience');
  const section = page.locator('#experience');
  await expect(section.getByText('لسه مضفتش خبرات.')).toBeVisible();

  await section.getByLabel('المسمى الوظيفي').fill('مندوب مبيعات');
  await section.getByLabel('الشركة').fill('شركة الأمل');
  await section.getByLabel('من').fill('2023-05');
  await section.getByLabel('لسه شغال هناك').check();
  await section.getByRole('button', { name: 'ضيف الخبرة' }).click();

  await expect(page.locator('#experience').getByText('حفظنا الخبرة.')).toBeVisible();
  const item = page.locator('#experience .experience-list li').first();
  await expect(item.getByRole('heading', { name: 'مندوب مبيعات' })).toBeVisible();
  await expect(item.getByText('شركة الأمل')).toBeVisible();
  await expect(item.getByText('لحد دلوقتي')).toBeVisible();

  await item.getByText('تعديل', { exact: true }).click();
  await item.getByLabel('المسمى الوظيفي').fill('مدير مبيعات');
  await item.getByRole('button', { name: 'احفظ التعديل' }).click();
  await expect(page.locator('#experience .experience-list li').first().getByRole('heading', { name: 'مدير مبيعات' })).toBeVisible();

  await page.locator('#experience .experience-list li').first().getByRole('button', { name: 'امسحها' }).click();
  await expect(page.locator('#experience').getByText('لسه مضفتش خبرات.')).toBeVisible();
});

test('an end month before the start month is refused', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=experience');
  const section = page.locator('#experience');
  await section.getByLabel('المسمى الوظيفي').fill('محاسب');
  await section.getByLabel('الشركة').fill('شركة النور');
  await section.getByLabel('من').fill('2024-05');
  await section.getByLabel('إلى').fill('2024-01');
  await section.getByRole('button', { name: 'ضيف الخبرة' }).click();
  await expect(page.locator('#experience').getByRole('alert')).toContainText('راجع البيانات');
});

test('skills and degrees are added on the edit page and read on the profile', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=skills');
  await page.getByLabel('اسم المهارة').fill('Excel');
  await page.getByRole('button', { name: 'ضيف المهارة' }).click();
  await expect(page.getByText('حفظنا المهارة.')).toBeVisible();

  await page.goto('/me/profile/edit?tab=education');
  await page.getByLabel('المؤهل', { exact: true }).fill('بكالوريوس تجارة');
  await page.getByLabel('الجامعة أو المعهد').fill('جامعة القاهرة');
  await page.getByLabel('سنة التخرج').fill('2024');
  await page.getByRole('button', { name: 'ضيف المؤهل' }).click();
  await expect(page.getByText('حفظنا المؤهل.')).toBeVisible();

  await page.goto('/me/profile');
  await expect(page.locator('ul.pf-skills')).toContainText('Excel');
  await expect(page.getByRole('heading', { name: 'بكالوريوس تجارة' })).toBeVisible();
  await expect(page.getByText('جامعة القاهرة')).toBeVisible();
});

test('a project is added with points and a link, shown on the profile and the CV, and deleted', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile/edit?tab=projects');
  await page.getByLabel('اسم المشروع').fill('متجر إلكتروني');
  await page.getByLabel('لينك المشروع (اختياري)').fill('github.com/me/shop');
  await page.getByLabel('وصف المشروع (اختياري)').fill('واجهة بـ Next.js\nدفع أونلاين');
  await page.getByRole('button', { name: 'ضيف المشروع' }).click();
  await expect(page.getByText('حفظنا المشروع.')).toBeVisible();
  await expect(page.locator('#projects li li')).toHaveCount(2);

  await page.goto('/me/profile');
  await expect(page.locator('#projects').getByRole('heading', { name: 'متجر إلكتروني' })).toBeVisible();
  await page.goto('/me/cv');
  await expect(page.getByText('github.com/me/shop')).toBeVisible();

  await page.goto('/me/profile/edit?tab=projects');
  await page.getByRole('button', { name: 'امسحه' }).click();
  await expect(page.getByText('لسه مضفتش مشاريع.')).toBeVisible();
});
