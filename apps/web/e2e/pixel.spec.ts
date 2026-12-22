import { expect, test } from '@playwright/test';
import { pixelAllowed } from '../lib/pixel-paths';

test('PX1 the pixel runs on public pages only, never on personal links or account pages', () => {
  for (const p of ['/', '/jobs', '/jobs/synthetic-1', '/jobs/synthetic-1/apply', '/companies/join', '/login'])
    expect(pixelAllowed(p), p).toBe(true);
  for (const p of ['/a/abs_x', '/i/conf_x', '/o/x', '/staff/setup/x', '/alerts/unsubscribe', '/me/profile', '/employer/login', '/admin'])
    expect(pixelAllowed(p), p).toBe(false);
});
