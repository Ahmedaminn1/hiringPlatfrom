import type { Page } from '@playwright/test';

/** Keeps Facebook's script out, so what the page asks the pixel to send stays readable. */
export async function holdPixel(page: Page) {
  await page.route('**/connect.facebook.net/**', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
}

export const pixelEvents = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { fbq?: { queue: unknown[][] } }).fbq?.queue ?? [])
      .filter((c) => c[0] === 'track' || c[0] === 'trackCustom')
      .map((c) => c[1]),
  );

export const searchedFor = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { fbq?: { queue: unknown[][] } }).fbq?.queue ?? [])
      .filter((c) => c[1] === 'Search')
      .map((c) => (c[2] as { search_string?: string } | undefined)?.search_string),
  );
