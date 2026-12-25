import { expect, test } from '@playwright/test';
import { holdsContact, pixelAllowed } from '../lib/pixel-paths';
import { holdPixel, pixelEvents, searchedFor } from './pixel-events';

test('PX1 the pixel runs on public pages only, never on personal links or account pages', () => {
  for (const p of ['/', '/jobs', '/jobs/synthetic-1', '/jobs/synthetic-1/apply', '/companies/join', '/login', '/cv'])
    expect(pixelAllowed(p), p).toBe(true);
  for (const p of [
    '/cv/x',
    '/admin/cvs',
    '/a/abs_x',
    '/i/conf_x',
    '/o/x',
    '/staff/setup/x',
    '/alerts/unsubscribe',
    '/me/profile',
    '/employer/login',
    '/admin',
  ])
    expect(pixelAllowed(p), p).toBe(false);
});

test('PX2 a search is counted once the words stop changing, and an empty list is not a search', async ({ page }) => {
  await holdPixel(page);
  await page.goto('/jobs');
  await expect.poll(() => pixelEvents(page)).toEqual(['PageView']);
  await page.getByRole('searchbox', { name: 'دور على وظيفة' }).pressSequentially('مبيعات', { delay: 50 });
  // The list is read from the server on every letter, so this can take a while on a busy machine.
  await expect.poll(() => pixelEvents(page), { timeout: 15_000 }).toEqual(['PageView', 'Search']);
  expect(await searchedFor(page)).toEqual(['مبيعات']);
});

test('PX3 what was done on a private page is sent once, from the next public page', async ({ page, context, baseURL }) => {
  await holdPixel(page);
  await context.addCookies([{ name: 'wz_pixel', value: 'CvUploaded.JobPosted', url: baseURL! }]);
  await page.goto('/jobs');
  await expect.poll(() => pixelEvents(page)).toEqual(['PageView', 'CvUploaded', 'JobPosted']);
  await page.reload();
  await expect.poll(() => pixelEvents(page)).toEqual(['PageView']);
});

test('PX4 nothing is sent while the search holds an email or a phone number', async ({ page }) => {
  for (const q of ['01012345678', '٠١٠ ١٢٣٤ ٥٦٧٨', '+20 10-1234-5678', 'me@example.test'])
    expect(holdsContact(`?q=${encodeURIComponent(q)}`), q).toBe(true);
  for (const q of ['مبيعات', 'مرتب 10000', 'محاسب 2026']) expect(holdsContact(`?q=${encodeURIComponent(q)}`), q).toBe(false);
  await holdPixel(page);
  await page.goto('/jobs?q=01012345678');
  await expect(page.getByRole('searchbox', { name: 'دور على وظيفة' })).toHaveValue('01012345678');
  await page.waitForTimeout(2500);
  expect(await pixelEvents(page)).toEqual([]);
});
