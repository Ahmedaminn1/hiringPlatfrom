// The company's phone, email, address and map: the owner saves them; visitors see them on the job page.
import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page) {
  await page.goto('/employer/login');
  await page.getByLabel('الإيميل').fill('owner@example.test');
  await page.getByLabel('الباسورد').fill('Passw0rd!');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((u) => !u.pathname.endsWith('/employer/login'));
}

test('CC1 the owner saves the contact details and picks a place on the map', async ({ page }) => {
  // The map pictures come from another site; the test keeps them off the network.
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await signIn(page);
  await page.goto('/employer/contact');
  await expect(page.getByRole('heading', { level: 1, name: 'بيانات الشركة والموقع' })).toBeVisible();
  await page.getByLabel('موبايل الشركة').fill('+20 100 555 1234');
  await page.getByLabel('إيميل الشركة').fill('not-an-email');
  await page.getByRole('button', { name: 'احفظ' }).click();
  await expect(page.locator('p.error')).toContainText('الإيميل مش مظبوط');
  await page.getByLabel('إيميل الشركة').fill('jobs@company.test');
  await page.getByLabel('عنوان الشركة').fill('شارع التحرير، الدقي');
  await page.getByRole('application', { name: 'خريطة موقع الشركة' }).click({ position: { x: 150, y: 120 } });
  await expect(page.getByText('اتحدد مكان الشركة على الخريطة')).toBeVisible();
  await page.getByRole('button', { name: 'احفظ' }).click();
  await expect(page.getByRole('status')).toContainText('حفظنا بيانات الشركة');
});

test('CC2 a visitor sees the address, never the phone or email, on the job page, and none on a confidential job', async ({ page }) => {
  await page.goto('/jobs/synthetic-1');
  const box = page.getByRole('region', { name: 'عنوان الشركة' });
  await expect(box.getByText('المعادي، القاهرة')).toBeVisible();
  await expect(page.getByText('hr@example.test')).toHaveCount(0);
  await expect(page.getByText('+20 100 123 4567')).toHaveCount(0);
  await expect(box.getByText('المعادي، القاهرة')).toBeVisible();
  await page.goto('/jobs/synthetic-2');
  await expect(page.getByRole('region', { name: 'عنوان الشركة' })).toHaveCount(0);
});
