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

test.describe('E70-E73 admin: companies and applicants', () => {
  test('E70 the companies page filters by verification and shows jobs and applicants per company', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/companies');
    const row = page.getByRole('listitem').filter({ hasText: 'شركة مستنية توثيق' });
    await expect(row).toContainText(/[2٢]/);
    await expect(row).toContainText(/[3٣]/);
    await page.getByRole('link', { name: 'موثقة', exact: true }).click();
    await expect(page.getByText('مفيش شركات بالبحث ده.')).toBeVisible();
    await page.getByRole('link', { name: 'غير موثقة' }).click();
    await expect(page.getByRole('link', { name: 'شركة مستنية توثيق', exact: true })).toBeVisible();
  });
  test('E71 a company page lists its jobs with applicant counts, and a job lists who applied', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/companies');
    await page.getByRole('link', { name: 'شركة مستنية توثيق', exact: true }).click();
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
    await page.getByRole('link', { name: 'منى سامي', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'الوظايف اللي قدم عليها' })).toBeVisible();
    await expect(page.getByText(/^قدم على [2٢]، ووصل للقايمة المختصرة أو أبعد في [1١]\.$/)).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'مندوب مبيعات' }).first()).toContainText('مارس ٢٠٢٤ — لحد دلوقتي');
    await expect(page.getByRole('link', { name: 'كل المتقدمين' })).toBeVisible();
    await expect(page.getByText('إكسل')).toBeVisible();
    await expect(page.getByRole('link', { name: 'شركة مستنية توثيق', exact: true }).first()).toBeVisible();
  });

  test('E72b the menu opens every job with its company, then who applied and their profile, and back', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.getByRole('navigation').getByRole('link', { name: 'الوظايف', exact: true }).click();
    const row = page.getByRole('listitem').filter({ hasText: 'مندوب مبيعات' });
    await expect(row.getByRole('link', { name: 'شركة مستنية توثيق', exact: true })).toBeVisible();
    await row.getByRole('link', { name: 'متقدم واحد' }).click();
    await page.getByRole('link', { name: 'منى سامي', exact: true }).click();
    await page.getByRole('link', { name: 'رجوع لمتقدمين مندوب مبيعات' }).click();
    await page.getByRole('link', { name: 'كل الوظايف' }).click();
    await expect(page).toHaveURL(/\/admin\/browse\/jobs$/);
  });

  test('E74 the trash on a company asks for its name before deleting; cancel and a wrong name delete nothing', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/companies');
    const trash = page.getByRole('link', { name: 'امسح شركة مستنية توثيق' });
    await trash.click();
    await expect(page.getByRole('heading', { name: 'مسح شركة مستنية توثيق' })).toBeVisible();
    await page.getByRole('link', { name: 'إلغاء' }).click();
    await expect(page).toHaveURL(/\/admin\/browse\/companies$/);
    await trash.click();
    await page.getByLabel('اكتب اسم الشركة للتأكيد:').fill('اسم تاني');
    await page.getByRole('button', { name: 'امسح الشركة نهائي' }).click();
    await expect(page.locator('p.error')).toHaveText('اسم الشركة اللي كتبته مش مطابق.');
    await page.getByLabel('اكتب اسم الشركة للتأكيد:').fill('شركة مستنية توثيق');
    await page.getByRole('button', { name: 'امسح الشركة نهائي' }).click();
    await expect(page.getByRole('status')).toHaveText('الشركة اتمسحت.');
  });

  test('E75 the trash on an applicant asks before deleting', async ({ page }, info) => {
    await signIn(page, adminOf(info.project.name));
    await page.goto('/admin/browse/applicants');
    await page.getByRole('link', { name: 'امسح منى سامي' }).click();
    await page.getByRole('button', { name: 'امسح المتقدم نهائي' }).click();
    await expect(page.getByRole('status')).toHaveText('المتقدم اتمسح.');
  });

  test('E73 in English the tables start from the left', async ({ page, context }, info) => {
    await signIn(page, adminOf(info.project.name));
    await context.addCookies([{ name: 'lang', value: 'en', url: page.url() }]);
    await page.goto('/admin');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('columnheader').first()).toHaveCSS('text-align', 'left');
  });

  for (const lang of ['ar', 'en'])
    test(`E72 the points of a job start under each other, English from the left and Arabic from the right (${lang})`, async ({
      page,
      context,
    }, info) => {
      await signIn(page, adminOf(info.project.name));
      await context.addCookies([{ name: 'lang', value: lang, url: page.url() }]);
      await page.goto('/admin/browse/applicants/74000000-0000-4000-8000-000000000001');
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const lists = await page.locator('ul.own-points').evaluateAll((uls) =>
        uls.map((ul) => {
          const rtl = getComputedStyle(ul).direction === 'rtl';
          const starts = [...ul.children].map((li) => {
            const range = document.createRange();
            range.selectNodeContents(li);
            const boxes = [...range.getClientRects()];
            return Math.round(rtl ? Math.max(...boxes.map((b) => b.right)) : Math.min(...boxes.map((b) => b.left)));
          });
          const own = ul.getBoundingClientRect();
          return {
            rtl,
            points: starts.length,
            spread: Math.max(...starts) - Math.min(...starts),
            indent: rtl ? own.right - starts[0]! : starts[0]! - own.left,
          };
        }),
      );
      expect(lists.map((l) => [l.rtl, l.points])).toEqual([
        [true, 3],
        [false, 3],
      ]);
      for (const l of lists) {
        expect(l.spread).toBeLessThanOrEqual(1);
        expect(l.indent).toBeGreaterThan(12);
        expect(l.indent).toBeLessThan(40);
      }
    });
});
