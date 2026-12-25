/** Says whether the answer a form carries came from a person's browser. */
export type BotCheck = (answer: string, ip: string) => Promise<boolean>;

const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Cloudflare Turnstile. Anything but a clear yes is a no: a wrong or used answer, an error, or no reply in time. */
export function turnstile(secret: string, fetchFn: typeof fetch = (input, init) => fetch(input, init)): BotCheck {
  return async (answer, ip) => {
    if (!answer || answer.length > 2048) return false;
    try {
      const res = await fetchFn(VERIFY, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ secret, response: answer, ...(ip === 'unknown' ? {} : { remoteip: ip }) }),
        signal: AbortSignal.timeout(5000),
      });
      return res.ok && ((await res.json()) as { success?: unknown }).success === true;
    } catch {
      return false;
    }
  };
}
