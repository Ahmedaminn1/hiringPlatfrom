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

test('the CV page is built from the profile and offers a PDF download', async ({ page }) => {
  await signIn(page, `01095${digits(6)}`, '/me/profile');
  await page.getByRole('link', { name: 'اعمل CV من بياناتك' }).first().click();
  await expect(page).toHaveURL(/\/me\/cv$/);
  await expect(page.getByRole('heading', { name: 'مرشح تجريبي' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'نزّل CV بصيغة PDF' })).toBeVisible();
});
