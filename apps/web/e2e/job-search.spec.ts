// The job list as on a job site: a city pick, posted-time and salary filters, the chosen filters as chips, and the number of matches.
import { expect, test } from '@playwright/test';

test('JS1 the list says how many jobs match and offers a city, a posted-time and a salary filter', async ({ page }) => {
  await page.goto('/jobs');
  await expect(page.getByText(/٧ وظيفة/).first()).toBeVisible();
  await expect(page.getByLabel('المدينة')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'نوع الشغل' });
  await expect(nav.getByRole('link', { name: 'آخر أسبوع' })).toBeVisible();
  await expect(nav.getByRole('link', { name: /من .* جنيه/ }).first()).toBeVisible();
});

test('JS2 chosen filters show as chips that each remove one filter, and the city is picked from the list', async ({ page }) => {
  await page.goto('/jobs?posted=7&min_salary=8000');
  const chips = page.getByRole('list', { name: 'الفلاتر المختارة' });
  await expect(chips.getByRole('link')).toHaveCount(2);
  await chips.getByRole('link', { name: /آخر أسبوع/ }).click();
  await expect(page).toHaveURL(/\/jobs\?min_salary=8000$/);
  await page.getByLabel('المدينة').selectOption('القاهرة');
  await page.getByRole('button', { name: 'بحث' }).click();
  await expect(page).toHaveURL(/city=%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9/);
  await expect(page).toHaveURL(/min_salary=8000/);
});

test('JS3 each job card says how long ago the job was posted', async ({ page }) => {
  await page.goto('/jobs');
  await expect(page.locator('main article').first()).toContainText('اتنشرت');
});
