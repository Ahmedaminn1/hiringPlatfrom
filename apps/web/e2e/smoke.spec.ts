// Smoke test for the web app: Arabic, right-to-left, self-hosted font, fits a 360 px phone, touch targets of 44 px,
// nothing loaded from another origin, and no match percentage shown to a candidate (rules G1-G4).
import { pixelAllowed } from '../lib/pixel-paths';
import { expect, test, type Page } from '@playwright/test';

// The SMS-link pages are read-only here, so the two browser projects can share their stand-in links (e2e/fake-api.mjs).
const link = (scenario: string) => `${scenario}_smoke`.padEnd(43, 'A');
const PAGES = [
  '/',
  '/jobs',
  '/jobs/synthetic-1',
  '/cv',
  '/login',
  `/i/${link('prop')}`,
  `/i/${link('conf')}`,
  `/a/${link('abs')}`,
] as const;

async function open(page: Page, path: string) {
  const foreign: string[] = [];
  const errors: string[] = [];
  const origin = new URL(test.info().project.use.baseURL ?? 'http://127.0.0.1:3100').origin;
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.origin !== origin && !['data:', 'blob:'].includes(u.protocol)) foreign.push(r.url());
  });
  page.on('response', (r) => r.status() >= 400 && r.request().isNavigationRequest() === false && errors.push(`${r.status()} ${r.url()}`));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const res = await page.goto(path, { waitUntil: 'networkidle' });
  expect(res?.status(), `${path} should load`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  return { foreign, errors };
}

for (const path of PAGES) {
  test.describe(path, () => {
    test('is Arabic and right-to-left', async ({ page }) => {
      await open(page, path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      expect(await page.evaluate(() => getComputedStyle(document.body).direction)).toBe('rtl');
      await expect(page.locator('main h1')).toBeVisible();
      // Text starts at the right edge: the heading's box ends near the right side of the viewport.
      const box = await page.locator('main h1').boundingBox();
      const vw = page.viewportSize()!.width;
      const centered = await page.locator('main h1').evaluate((el) => getComputedStyle(el.parentElement!).textAlign === 'center');
      if (!centered) expect(box!.x + box!.width).toBeGreaterThan(vw * 0.6);
    });

    test('has no horizontal scroll at this viewport', async ({ page }) => {
      await open(page, path);
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(scroll).toBeLessThanOrEqual(client);
    });

    test('uses the self-hosted Arabic font and loads nothing from another origin', async ({ page }) => {
      const { foreign, errors } = await open(page, path);
      expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('IBM Plex Sans Arabic');
      expect(await page.evaluate(() => document.fonts.check('16px "IBM Plex Sans Arabic"', 'مرحبا'))).toBe(true);
      const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
      expect(loaded.some((f) => f.includes('IBM Plex Sans Arabic'))).toBe(true);
      // The Meta Pixel is the one outside script here, and only on public pages. Google's tag runs on the live address alone.
      const unexpected = pixelAllowed(path) ? foreign.filter((u) => !/(\.|\/\/)facebook\.(net|com)\//.test(u)) : foreign;
      expect(unexpected, `requests to other origins: ${unexpected.join(', ')}`).toEqual([]);
      expect(errors, `console errors: ${errors.join(' | ')}`).toEqual([]);
    });

    test('every touch target is at least 44 x 44 px', async ({ page }) => {
      await open(page, path);
      // A control inside a closed <details> has no box until it is opened, and a person opens it to use it.
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      const targets = page.locator('a[href], button, input:not([type="hidden"]), select, textarea, [role="button"]');
      const count = await targets.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        // Controls hidden at this width (display: none) cannot be touched.
        if (!(await targets.nth(i).isVisible())) continue;
        // A box or a circle is pressed through the words beside it too, so its whole row is the target.
        const row = targets.nth(i).locator('xpath=self::input[@type="checkbox" or @type="radio"]/ancestor::label');
        const box = await ((await row.count()) ? row : targets.nth(i)).boundingBox();
        expect(box, `target ${i} has no box`).not.toBeNull();
        expect(box!.height, `target ${i} height`).toBeGreaterThanOrEqual(44);
        expect(box!.width, `target ${i} width`).toBeGreaterThanOrEqual(44);
      }
    });

    test('shows no match percentage (rule G4)', async ({ page }) => {
      await open(page, path);
      // The one on the CV page says how much of the form is filled in.
      await page.locator('.cvp-progress').evaluateAll((all) => all.forEach((e) => e.remove()));
      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/\d\s*[%٪]|[%٪]\s*\d|[٠-٩]\s*[%٪]/);
    });
  });
}

test('an unknown address is a clear 404 in Arabic, not a blank page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

// The jobs list with known data. It needs the stand-in API, so it does not run against a deployed Worker (which has the real API).
test.describe('jobs list', () => {
  test.skip(Boolean(process.env.E2E_BASE_URL), 'uses the stand-in API');

  test('shows each job with its company, place and salary, and says so when the company is confidential', async ({ page }) => {
    await open(page, '/jobs');
    const cards = page.locator('main article');
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toContainText('مندوب مبيعات تجريبي');
    await expect(cards.nth(0)).toContainText('شركة تجريبية');
    await expect(cards.nth(0)).toContainText('دوام كامل');
    await expect(cards.nth(0)).toContainText('جنيه (صافي)');
    await expect(cards.nth(1)).toContainText('شركة غير معلنة');
    await expect(cards.nth(1)).toContainText('عن بعد');
    await expect(cards.nth(1)).not.toContainText('جنيه'); // hidden salary shows no number
  });

  test('"more jobs" loads the next page', async ({ page }) => {
    await open(page, '/jobs');
    await page.getByRole('link', { name: 'شوف وظايف أكتر' }).click();
    await expect(page).toHaveURL(/cursor=page-2/);
    await expect(page.locator('main article')).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'شوف وظايف أكتر' })).toHaveCount(0);
  });

  test('a search with no match says so and offers a way back', async ({ page }) => {
    await open(page, '/jobs?q=none');
    await expect(page.getByText('مفيش وظايف بتطابق بحثك')).toBeVisible();
    await expect(page.getByRole('link', { name: 'شوف كل الوظايف' })).toBeVisible();
  });

  test('when the API fails the page says so, shows a retry, and leaks nothing about the failure', async ({ page }) => {
    const { errors } = await open(page, '/jobs?q=boom');
    await expect(page.locator('main section[role="alert"]')).toContainText('مقدرناش نحمل الوظايف');
    await expect(page.getByRole('link', { name: 'حاول تاني' })).toBeVisible();
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/500|internal_error|127\.0\.0\.1/);
    expect(errors).toEqual([]);
  });

  test('the visitor can ask for the jobs open to women or to men', async ({ page }) => {
    await open(page, '/jobs');
    const filters = page.getByRole('navigation', { name: 'نوع الشغل' });
    await filters.getByRole('link', { name: 'إناث' }).click();
    await expect(page).toHaveURL(/gender=female/);
    await expect(filters.getByRole('link', { name: 'إناث' })).toHaveAttribute('aria-current', 'true');
  });
  test('a filter is added to the address, marked as on, and taken off by a second press', async ({ page }) => {
    await open(page, '/jobs?q=x');
    const filters = page.getByRole('navigation', { name: 'نوع الشغل' });
    await filters.getByRole('link', { name: 'دوام كامل' }).click();
    await expect(page).toHaveURL(/q=x&employment_type=full_time/);
    await expect(filters.getByRole('link', { name: 'دوام كامل' })).toHaveAttribute('aria-current', 'true');
    await filters.getByRole('link', { name: 'دوام كامل' }).click();
    await expect(page).toHaveURL(/\/jobs\?q=x$/);
  });

  test('typing searches by itself and the box keeps what is typed', async ({ page }) => {
    await open(page, '/jobs');
    await page.locator('#q').pressSequentially('مندوب مبيعات', { delay: 40 });
    await expect(page).toHaveURL(/q=%D9%85%D9%86%D8%AF%D9%88%D8%A8\+/);
    await expect(page.locator('#q')).toHaveValue('مندوب مبيعات');
    await expect(page.locator('#q')).toBeFocused();
    await page.getByRole('link', { name: 'مسح الكل' }).click();
    await expect(page.locator('#q')).toHaveValue('');
  });

  test('the searched words are marked in the results', async ({ page }) => {
    await open(page, '/jobs?q=' + encodeURIComponent('مبيعات مند'));
    await expect(page.locator('h2 mark.found')).toHaveText(['مند', 'مبيعات']);
  });

  test('the search form keeps its text and fits 360 px', async ({ page }) => {
    await open(page, '/jobs');
    await page.fill('#q', 'مبيعات');
    await page.getByRole('button', { name: 'بحث' }).click();
    await expect(page).toHaveURL(/q=/);
    await expect(page.locator('#q')).toHaveValue('مبيعات');
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
  });
});

test('a job card opens the job from anywhere on it, and its logo opens the company', async ({ page }) => {
  await page.goto('/jobs');
  const card = page.locator('article').first();
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 20);
  await expect(page).toHaveURL(/\/jobs\/[^/]+$/);
  await page.goto('/jobs');
  await page.locator('article').first().locator('.company-logo-link').click();
  await expect(page).toHaveURL(/\/jobs\/[^/]+\/company$/);
});

test('the heading over the jobs starts at the side its language starts from', async ({ page, context, baseURL }) => {
  for (const lang of ['ar', 'en']) {
    await context.addCookies([{ name: 'lang', value: lang, url: baseURL! }]);
    await page.goto('/');
    const gap = await page.locator('#jobs').evaluate((section) => {
      const words = document.createRange();
      words.selectNodeContents(section.querySelector('h2')!);
      const text = words.getBoundingClientRect();
      const box = section.getBoundingClientRect();
      const { direction, paddingLeft, paddingRight } = getComputedStyle(section);
      return direction === 'rtl' ? box.right - parseFloat(paddingRight) - text.right : text.left - box.left - parseFloat(paddingLeft);
    });
    expect(Math.abs(gap), lang).toBeLessThan(2);
  }
});
