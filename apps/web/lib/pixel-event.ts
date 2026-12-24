import { cookies } from 'next/headers';
import { PIXEL_COOKIE, type PixelEvent } from './pixel-events';

/** Notes something done on a private page. The pixel never runs there, so it is sent from the next public one. */
export async function sendPixelLater(event: PixelEvent): Promise<void> {
  const jar = await cookies();
  const waiting = jar.get(PIXEL_COOKIE)?.value.split('.') ?? [];
  jar.set(PIXEL_COOKIE, [...waiting, event].slice(-5).join('.'), { path: '/', maxAge: 60 * 60 * 24, sameSite: 'lax' });
}
