/** An email ready to send. The address is used to send and never written to a log. */
export interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** One-click unsubscribe (RFC 8058): mail apps show their own "unsubscribe" button. */
  unsubscribeUrl?: string;
}

export interface Mailer {
  send(mail: Email): Promise<void>;
}

export class MailProviderError extends Error {}

/** Local development: nothing leaves the machine. */
export class ConsoleMailer implements Mailer {
  async send(mail: Email): Promise<void> {
    console.log(`[mail] subject="${mail.subject}" text=${mail.text.length}b`);
  }
}

/** Sends nothing: used where there is no email account yet. */
export class DisabledMailer implements Mailer {
  async send(): Promise<void> {
    throw new MailProviderError('email_disabled');
  }
}

/** Resend (https://resend.com): one HTTPS call per email, so it runs on Workers. */
export class ResendMailer implements Mailer {
  constructor(
    private readonly cfg: { apiKey: string; from: string },
    // An arrow, not `fetch` itself: Workers refuse a bare fetch called as a method of this object ("Illegal invocation").
    private readonly fetchFn: typeof fetch = (input, init) => fetch(input, init),
  ) {}

  async send(mail: Email): Promise<void> {
    const headers: Record<string, string> = {};
    if (mail.unsubscribeUrl) {
      headers['List-Unsubscribe'] = `<${mail.unsubscribeUrl}>`;
      headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
    }
    const res = await this.fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${this.cfg.apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: this.cfg.from,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        ...(Object.keys(headers).length ? { headers } : {}),
      }),
    });
    // The reason is the status and Resend's error name and message with anything that looks like an address removed: the answer may repeat it.
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { name?: unknown; message?: unknown } | null;
      const name = typeof body?.name === 'string' ? body.name.slice(0, 40) : '';
      const message = typeof body?.message === 'string' ? body.message.replace(/\S+@\S+/g, '<address>').slice(0, 90) : '';
      throw new MailProviderError(`mail_provider_status_${res.status}${name ? ` ${name}` : ''}${message ? `: ${message}` : ''}`);
    }
  }
}

export interface MailEnv {
  EMAIL_PROVIDER: 'console' | 'disabled' | 'resend';
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

export function createMailer(env: MailEnv, fetchFn?: typeof fetch): Mailer {
  switch (env.EMAIL_PROVIDER) {
    case 'console':
      return new ConsoleMailer();
    case 'disabled':
      return new DisabledMailer();
    case 'resend':
      return new ResendMailer({ apiKey: env.RESEND_API_KEY!, from: env.EMAIL_FROM! }, fetchFn);
  }
}
