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
  await page.getByRole('link', { name: 'من بيانات ملفي وصورتي' }).first().click();
  await expect(page).toHaveURL(/\/me\/cv$/);
  await expect(page.getByRole('heading', { name: 'مرشح تجريبي' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'نزّل CV بصيغة PDF' })).toBeVisible();
});

test('a LinkedIn export is read, shown for review, and added to the profile', async ({ page }) => {
  await signIn(page, `01096${digits(6)}`, '/me/cv/linkedin');
  const positions =
    'Company Name,Title,Description,Location,Started On,Finished On\n"Nile Trading, Cairo",Sales Representative,"Field sales",Cairo,Jan 2021,Mar 2023\n';
  const skills = 'Name\nNegotiation\nExcel\n';
  await page.getByLabel('ملف اللينكدإن (ZIP أو CSV)').setInputFiles([
    { name: 'Positions.csv', mimeType: 'text/csv', buffer: Buffer.from(positions) },
    { name: 'Skills.csv', mimeType: 'text/csv', buffer: Buffer.from(skills) },
  ]);
  await page.getByRole('button', { name: 'اقرا الملف' }).click();
  await expect(page.getByText('Sales Representative')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('Negotiation')).toBeVisible();
  await page.getByRole('checkbox').last().uncheck();
  await page.getByRole('button', { name: 'ضيفهم لملفي واعمل الـ CV' }).click();
  await expect(page).toHaveURL(/\/me\/cv\?imported=2$/);
  await expect(page.locator('.cv-role strong')).toHaveText('Sales Representative', { timeout: 15000 });
  await expect(page.getByText('Negotiation')).toBeVisible();
  await expect(page.getByText('Excel')).toHaveCount(0);
});

test('a file that is not a LinkedIn export is refused with a reason', async ({ page }) => {
  await signIn(page, `01097${digits(6)}`, '/me/cv/linkedin');
  await page
    .getByLabel('ملف اللينكدإن (ZIP أو CSV)')
    .setInputFiles({ name: 'other.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') });
  await page.getByRole('button', { name: 'اقرا الملف' }).click();
  await expect(page.locator('p.error')).toContainText('مالقيناش', { timeout: 15000 });
});

test('links added in the profile show on the profile and on the CV', async ({ page }) => {
  await signIn(page, `01098${digits(6)}`, '/me/profile/edit?tab=links');
  await page.getByLabel('اللينك', { exact: true }).fill('github.com/ahmed-demo');
  await page.getByLabel('النوع').selectOption('github');
  await page.getByRole('button', { name: 'ضيف اللينك' }).click();
  await expect(page.getByRole('status')).toContainText('حفظنا اللينك');
  await expect(page.getByRole('link', { name: 'github.com/ahmed-demo' })).toHaveAttribute('href', 'https://github.com/ahmed-demo');
  await page.goto('/me/cv');
  await expect(page.locator('.cv-links a')).toHaveText('github.com/ahmed-demo');

  // a link typed with http:// is kept, and stored as https
  await page.goto('/me/profile/edit?tab=links');
  await page.getByLabel('اللينك', { exact: true }).fill('http://ahmed-demo.dev');
  await page.getByLabel('النوع').selectOption('portfolio');
  await page.getByRole('button', { name: 'ضيف اللينك' }).click();
  await expect(page.getByRole('link', { name: 'ahmed-demo.dev' })).toHaveAttribute('href', /^https:\/\/ahmed-demo\.dev\/?$/);
});
