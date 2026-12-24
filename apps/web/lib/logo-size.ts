import { getCloudflareContext } from '@opennextjs/cloudflare';

// Companies upload logos of any size, often well over a thousand pixels, and they are shown at 88 at most.
const WIDTH = 192;
const SUFFIX = `-w${WIDTH}`;

/** The shrunk copy gets its own tag, so it is not mistaken for the original the API knows. */
export const sized = {
  mark: (etag: string) => etag.replace(/"$/, `${SUFFIX}"`),
  strip: (etag: string) => etag.replace(`${SUFFIX}"`, '"'),
};

interface Images {
  input(stream: ReadableStream): {
    transform(o: { width: number; fit: 'scale-down' }): {
      output(o: { format: 'image/webp'; quality: number }): Promise<{ response(): Response }>;
    };
  };
}

/**
 * The logo at display size, or null to send the original (not on Cloudflare, or the resize failed).
 * The original is only read through a copy of the response, so it can still be sent afterwards.
 */
export async function shrinkLogo(res: Response, etag: string | null): Promise<ArrayBuffer | null> {
  let images: Images | undefined;
  let waitUntil: ((p: Promise<unknown>) => void) | undefined;
  try {
    const cf = getCloudflareContext();
    images = (cf.env as { IMAGES?: Images }).IMAGES;
    waitUntil = cf.ctx.waitUntil.bind(cf.ctx);
  } catch {
    return null; // not running on Cloudflare
  }
  if (!images || !res.body) return null;
  try {
    // The tag names the uploaded picture, so a kept copy can never be a stale one.
    const cache = etag ? (globalThis.caches as unknown as { default?: Cache })?.default : undefined;
    const key = `https://logo.internal/${encodeURIComponent(etag ?? '')}${SUFFIX}`;
    const kept = await cache?.match(key);
    if (kept) return kept.arrayBuffer();
    const out = await images
      .input(res.clone().body!)
      .transform({ width: WIDTH, fit: 'scale-down' })
      .output({ format: 'image/webp', quality: 85 });
    const bytes = await out.response().arrayBuffer();
    if (cache) waitUntil?.(cache.put(key, new Response(bytes, { headers: { 'cache-control': 'public, max-age=604800' } })));
    return bytes;
  } catch (e) {
    console.error(JSON.stringify({ event: 'logo_resize_failed', reason: e instanceof Error ? e.message : String(e) }));
    return null;
  }
}
