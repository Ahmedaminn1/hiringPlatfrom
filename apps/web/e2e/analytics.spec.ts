// Google Analytics counts every page, and no page may tell it a secret link, a record's number or what someone searched for.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { cleanAddress, isOpenPage, TAG_ID } from '../lib/analytics-paths';

const LIVE = 'https://wuzzafny.com';
const clean = (path: string) => cleanAddress(new URL(path, LIVE)).slice(LIVE.length);
const open = (path: string) => isOpenPage(new URL(path, LIVE));

interface Sent {
  by: 'tag' | 'site';
  page: string;
  from: string;
  title: string;
}

// Google's script stays out. This does what the real one was seen to do: a moment after it loads it goes through the queue,
// counts the page and calls the functions it finds there; it counts again a second after the address changes, with the
// address as it stands; and it looks at the switch each time.
const STAND_IN = `(() => {
  const sent = (window.sentToGoogle = []);
  const send = (by, page, from, title) => window['ga-disable-${TAG_ID}'] === true || sent.push({ by, page, from, title });
  let at = location.href, started = false, wait;
  const take = (c) => {
    if (typeof c === 'function') c();
    else if (c[0] === 'config') send('tag', at, document.referrer, document.title);
    else if (c[0] === 'event') send('site', c[2].page_location, c[2].page_referrer, c[2].page_title);
  };
  const push = dataLayer.push.bind(dataLayer);
  dataLayer.push = (c) => { push(c); if (started) take(c); };
  setTimeout(() => { for (let i = 0; i < dataLayer.length; i++) take(dataLayer[i]); started = true; }, 30);
  const moved = () => { clearTimeout(wait); wait = setTimeout(() => { if (at !== location.href) { send('tag', location.href, at, document.title); at = location.href; } }, 1000); };
  for (const name of ['pushState', 'replaceState']) { const real = history[name]; history[name] = function (...a) { real.apply(this, a); moved(); }; }
  addEventListener('popstate', moved);
})();`;

/** The tag runs on the live address only, so the tests' own server answers for it. */
async function liveSite(page: Page, baseURL: string) {
  await page.route('**/www.googletagmanager.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: STAND_IN }));
  await page.route('**/connect.facebook.net/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.route(`${LIVE}/**`, async (r) => {
    const at = new URL(r.request().url());
    const headers = await r.request().allHeaders();
    delete headers.host;
    const response = await page.request.fetch(baseURL + at.pathname + at.search, { method: r.request().method(), headers });
    await r.fulfill({ response });
  });
}
const sent = (page: Page) => page.evaluate(() => (window as unknown as { sentToGoogle?: Sent[] }).sentToGoogle ?? []);
const short = (s: Sent[]) => s.map((v) => [v.by, v.page.replace(LIVE, ''), v.from.replace(LIVE, '')]);

test('GA1 an address leaves out link secrets, record numbers and searches, and keeps the ad campaign', () => {
  const secret = 'Xy9_'.repeat(11).slice(0, 43);
  const id = 'c0000000-0000-4000-8000-000000000001';
  expect(clean(`/staff/setup/${secret}`)).toBe('/staff/setup/id');
  for (const p of ['a', 'i', 'o']) expect(clean(`/${p}/${secret}`)).toBe(`/${p}/id`);
  expect(clean(`/alerts/unsubscribe?token=${secret}`)).toBe('/alerts/unsubscribe');
  expect(clean(`/employer/applications/${id}/offer`)).toBe('/employer/applications/id/offer');
  expect(clean(`/admin/browse/applicants/${id}?job=${id}`)).toBe('/admin/browse/applicants/id');
  expect(clean('/admin/browse/applicants?q=منى')).toBe('/admin/browse/applicants');
  expect(clean('/jobs?q=01012345678&city=giza')).toBe('/jobs');
  expect(clean('/jobs/synthetic-1/apply?utm_source=facebook&utm_campaign=sales&next=/me')).toBe(
    '/jobs/synthetic-1/apply?utm_source=facebook&utm_campaign=sales',
  );
});

test('GA2 the tag is left alone only where nothing is about a person', () => {
  for (const p of ['/', '/jobs', '/jobs?q=مبيعات', '/jobs/synthetic-1', '/internships', '/salaries', '/privacy'])
    expect(open(p), p).toBe(true);
  for (const p of ['/jobs?q=01012345678', '/jobs/synthetic-1/apply', '/internships/n1/apply', '/login', '/companies/join', '/cv'])
    expect(open(p), p).toBe(false);
  for (const p of ['/me/profile', '/employer', '/employer/login', '/admin', '/i/x', '/staff/setup/x']) expect(open(p), p).toBe(false);
});

test('GA3 every page of the site keeps a name of its own in the reports', () => {
  const files = readdirSync('app', { recursive: true, encoding: 'utf8' }).filter((f) => /[\\/]page\.tsx$/.test(f));
  expect(files.length).toBeGreaterThan(50);
  for (const file of files) {
    const route = `/${file.replaceAll('\\', '/').slice(0, -'/page.tsx'.length)}`.replace(/\/\([^/]+\)/g, '');
    const address = route.replace(/\[[^\]]+\]/g, 'x9');
    // A record's number or a link's secret is one "id"; a page's own words are never taken for one.
    expect(clean(address).replaceAll('x9', 'id'), route).toBe(route.replace(/\[[^\]]+\]/g, 'id'));
    // The title is sent too, so a page about a person has a title that is the same for everyone.
    if (/generateMetadata\(\s*[^)\s]/.test(readFileSync(`app/${file}`, 'utf8'))) expect(open(address), route).toBe(true);
  }
});

test('GA4 on open pages the tag counts by itself, once for each page', async ({ page, baseURL }) => {
  await liveSite(page, baseURL!);
  await page.goto(`${LIVE}/jobs`);
  await expect.poll(async () => short(await sent(page))).toEqual([['tag', '/jobs', '']]);
  await page.getByRole('link', { name: 'مندوب مبيعات تجريبي' }).first().click();
  await page.waitForURL(/\/jobs\/synthetic-1$/);
  await page.waitForTimeout(2500);
  expect(short(await sent(page))).toEqual([
    ['tag', '/jobs', ''],
    ['tag', '/jobs/synthetic-1', '/jobs'],
  ]);
});

test('GA5 a personal link is counted without its secret, and so is the page opened after it', async ({ page, baseURL }) => {
  await liveSite(page, baseURL!);
  const secret = 'prop_count'.padEnd(43, 'A');
  await page.goto(`${LIVE}/i/${secret}`);
  await expect.poll(async () => short(await sent(page))).toEqual([['site', '/i/id', '']]);
  await page
    .getByRole('navigation', { name: /^(التنقل|أقسام الموقع)$/ })
    .getByRole('link', { name: 'الوظايف', exact: true })
    .click();
  await page.waitForURL(/\/jobs$/);
  await page.waitForTimeout(2500);
  const all = await sent(page);
  expect(short(all)).toEqual([
    ['site', '/i/id', ''],
    ['site', '/jobs', '/i/id'],
  ]);
  expect(all.map((v) => v.title)).toEqual(['مقابلتك — وظفني', 'الوظايف — وظفني']);
  expect(JSON.stringify(all)).not.toContain(secret);
});

test('GA6 nothing is loaded from Google away from the live address', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => /google/.test(new URL(r.url()).host) && asked.push(r.url()));
  await page.goto('/jobs', { waitUntil: 'networkidle' });
  expect(asked).toEqual([]);
  expect(await page.evaluate(() => 'dataLayer' in window)).toBe(false);
});
