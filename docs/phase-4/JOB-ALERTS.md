# Job alerts by email

A candidate who agrees (consent `job_alerts`, text shown in the profile) and has an email on the account gets a digest of new jobs in
their chosen fields (none chosen = all) soon after it is posted: at most one email an hour (v2 consent text, migration 040). Candidates who agreed to the v1 text (twice a week) stay on 3 days.

- **Who is due:** `app.job_alert_pending()` (migration 039). It reads only jobs from `app.public_job_list()`.
- **When:** the 15-minute cron runs `sendJobAlerts` after the other tasks. A candidate is marked done only after the provider accepted
  their email, so a failure is retried on the next run.
- **Stop:** the profile (withdraws the consent) or the signed link in every email (`/alerts/unsubscribe`, one click on a page, never on
  opening the link). The email also carries the `List-Unsubscribe` one-click headers.
- **Provider:** Resend. `EMAIL_PROVIDER=disabled` (the default) sends nothing; `apps/api/wrangler.jsonc` sets `resend` with `EMAIL_FROM` no-reply@wuzzafny.com.

## Turning it on (Preview)

1. Create a Resend account and verify a sending domain (SPF, DKIM, DMARC records at the domain's DNS).
2. `wrangler secret put RESEND_API_KEY` on the API Worker; set `EMAIL_FROM` (for example `Wuzzafny <alerts@your-domain>`) and change
   `EMAIL_PROVIDER` to `resend` in `apps/api/wrangler.jsonc`. Changing the provider before the secret exists makes the API refuse to start.
3. The cron Worker reads the same variables.
