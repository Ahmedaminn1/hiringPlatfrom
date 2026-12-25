# Production setup: state and what is left

Nothing is deployed to production. `apps/api/wrangler.production.jsonc` and `apps/web/wrangler.production.jsonc` are prepared
configuration only. Preview files and the Preview deploy job are untouched.

## Done

| Item | State |
|---|---|
| Supabase project `hiringplatform-prod` (eu-west-1) | All migrations applied, marker `production`, no data |
| Database logins `app_api`, `app_cron` | Created from `supabase/roles/`, random passwords kept only in the owner's secret file |
| Hyperdrive `hiring-prod-db` (`78d50b26...`) and `hiring-prod-cron` (`1d7396b3...`) | Caching disabled, origin connection limit 8, session pooler `aws-1-eu-west-1.pooler.supabase.com` |
| Supabase Data API | Off |

## Left, in order

1. Legal and data-location decision (ADR-0012, DR-10, DR-22) before any real data.
2. R2 bucket `hiring-prod-documents`, private.
3. New production secrets on the Worker, set by the owner in their own terminal (never Preview's values):
   `JWT_SECRET`, `OTP_PEPPER`, `TOTP_ENC_KEY`, `RESEND_API_KEY`, `WHATSAPP_TOKEN`.
   `TURNSTILE_SECRET` is optional: it turns on the check on the CV page (`/cv`). Deploy the web Worker with the public `TURNSTILE_SITE_KEY` in `vars` of `apps/web/wrangler.production.jsonc` first, then set the secret.
4. WhatsApp production number and the `wuzzafny_otp` template.
5. Domain: `wuzzafny.com` (web) and `api.wuzzafny.com` (API) as Worker custom domains; `routes` are now set in both production files; the first deploy creates the DNS records and certificates (zone must be on the same Cloudflare account).
6. Protected deploy: `.github/workflows/deploy-production.yml` (manual only, needs the `production` GitHub environment). Before the first run, in GitHub: Settings, Environments, New environment `production`; turn on Required reviewers (add the owner); limit deployment branches to `main`; add environment secrets `CLOUDFLARE_API_TOKEN` (a token made for production: Workers Scripts Edit, Hyperdrive Read) and `CLOUDFLARE_ACCOUNT_ID`. Then Actions, Deploy Production, Run workflow, type `DEPLOY-PRODUCTION`. Leave `probe` off until step 5 is done.
7. First admin with TOTP; run `supabase/preview-checks/app_api_login_audit.sql` against production.
8. Backups and point-in-time recovery, monitoring, security review.
