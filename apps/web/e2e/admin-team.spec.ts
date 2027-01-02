// The owner adds an employee and ticks what they may open; that account sees only those pages.
import { expect, test, type Page } from '@playwright/test';

const ownerOf = (project: string) => (project === 'desktop' ? 'admin2@example.test' : 'admin@example.test');

async function signIn(page: Page, email: string) {
  await page.goto('/admin/login');
  await page.getByLabel('الإيميل').fill(email);
  await page.getByLabel('الباسورد').fill('Passw0rd!');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL(/\/admin$/);
}

test.describe('E80-E81 admin: team and permissions', () => {
  test('E80 the owner adds an employee with chosen permissions and gets the password link', async ({ page }, info) => {
    await signIn(page, ownerOf(info.project.name));
    await page.goto('/admin/team');
    await expect(page.getByText('كريم فتحي')).toBeVisible();
    const add = page.locator('section[aria-labelledby="add-h"]');
    await add.getByLabel('اسم الموظف').fill('سارة محمود');
    await add.getByLabel('إيميل الشغل').fill('sara@example.test');
    await add.getByLabel('القسم').fill('الموارد البشرية');
    // Ticking "follow up" alone also gives "view".
    await add.getByRole('group', { name: 'السير الذاتية' }).getByLabel('يتابع ويغير المرحلة').check();
    await add.getByRole('button', { name: 'ضيف الموظف' }).click();
    await expect(add.getByRole('status')).toContainText('sara@example.test');
    await add.getByText('الإيميل موصلش؟ انسخ اللينك').click();
    await expect(add.getByRole('textbox', { name: /sara@example\.test/ })).toHaveValue(/\/admin\/set-password\/b{43}$/);
    const row = page.getByRole('listitem').filter({ hasText: 'sara@example.test' });
    await expect(row).toContainText('الموارد البشرية');
    await expect(row).toContainText('السير الذاتية');
    await expect(row).toContainText('لسه معملش الباسورد');
  });

  test('E80b permissions are changed, the account is stopped, and a new link is given', async ({ page }, info) => {
    await signIn(page, ownerOf(info.project.name));
    await page.goto('/admin/team');
    const row = page.getByRole('listitem').filter({ hasText: 'karim@example.test' });
    await row.getByText('عدل صلاحياته').click();
    await row.getByRole('group', { name: 'المتقدمين' }).getByLabel('يشوف').check();
    await row.getByRole('button', { name: 'احفظ' }).click();
    await expect(page.getByRole('status')).toContainText('التعديل اتحفظ.');
    await expect(row).toContainText('المتقدمين، السير الذاتية');
    await row.getByRole('button', { name: 'لينك باسورد جديد' }).click();
    await row.getByText('الإيميل موصلش؟ انسخ اللينك').click();
    await expect(row.getByRole('textbox', { name: /karim@example\.test/ })).toHaveValue(/set-password\/c{43}$/);
    await row.getByText('عدل صلاحياته').click();
    await row.getByRole('button', { name: 'وقف الحساب' }).click();
    await expect(row).toContainText('موقوف');
  });

  test('E80c the new employee sets a password from the link; a dead link says so', async ({ page }) => {
    const fill = async (token: string) => {
      await page.goto(`/admin/set-password/${token}`);
      await page.getByLabel('الباسورد الجديد').fill('a-long-password-1');
      await page.getByLabel('اكتبه تاني').fill('a-long-password-1');
      await page.getByRole('button', { name: 'احفظ الباسورد' }).click();
    };
    await fill('z'.repeat(43));
    await expect(page.getByRole('alert').filter({ hasText: 'اللينك ده مش شغال' })).toBeVisible();
    await fill('b'.repeat(43));
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test('E81 a limited account sees only its pages and is turned away from the rest', async ({ page }) => {
    await signIn(page, 'hr@example.test');
    const menu = page.getByRole('navigation', { name: 'قايمة الإدارة' });
    await expect(menu.getByRole('link', { name: 'السير الذاتية' })).toBeAttached();
    await expect(menu).toContainText('الموارد البشرية');
    for (const name of ['المتقدمين', 'الإعدادات', 'سجل العمليات', 'فريق الإدارة'])
      await expect(menu.getByRole('link', { name, exact: true })).toHaveCount(0);
    for (const path of ['/admin/browse/applicants', '/admin/team', '/admin/settings']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: 'الصفحة دي مش من صلاحياتك' })).toBeVisible();
    }
    await page.goto('/admin/cvs');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('السير الذاتية');
    await expect(page.locator('details.cvs-stage, details.cvs-delete')).toHaveCount(0);
  });
});
