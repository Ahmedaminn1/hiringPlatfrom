import { test } from '@playwright/test';
test('dbg', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('الإيميل').fill('admin@example.test');
  await page.getByLabel('الباسورد').fill('Passw0rd!');
  await page.getByRole('button', { name: 'دخول' }).click();
  await page.waitForURL((u) => !u.pathname.endsWith('/admin/login'));
  await page.goto('/admin/companies/all');
  const company = page.getByRole('listitem', { name: 'شركة مستنية توثيق' });
  const sm = company.getByText('مراجعة التوثيق', { exact: true });
  const info2 = await page.evaluate(() => {
    const s = [...document.querySelectorAll('summary')].find((x) => x.textContent?.trim() === 'مراجعة التوثيق')!;
    const b = s.getBoundingClientRect();
    const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return [b.x, b.y, b.width, b.height, innerHeight, scrollY, e?.tagName + '.' + e?.className].join(' | ');
  });
  console.log(info2);
  await sm.click({ timeout: 5000 }).catch((e) => console.log('ERR ' + String(e).slice(0, 400)));
  await page.screenshot({ path: 'C:/Users/egypt/AppData/Local/Temp/claude/s/865668186458/scratchpad/dbg.png' });
});
