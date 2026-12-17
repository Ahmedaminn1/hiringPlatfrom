<div align="center">

# Wuzzafny · وظفني

**Hiring platform for Egypt.** Arabic first (RTL), mobile first, multi-tenant.

[![CI](https://github.com/Ahmedaminn1/hiringPlatfrom/actions/workflows/ci.yml/badge.svg)](https://github.com/Ahmedaminn1/hiringPlatfrom/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%E2%89%A5%2022.13-339933)
![pnpm](https://img.shields.io/badge/pnpm-11-F69220)
![Next.js](https://img.shields.io/badge/Next.js-16-000000)
![Hono](https://img.shields.io/badge/Hono-4-E36002)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-RLS-4169E1)

</div>

Wuzzafny connects job seekers and companies. Candidates find a job, apply in a few minutes and follow their application step by step. Companies publish reviewed jobs, screen applicants, interview, send offers and onboard the people they hire. A small admin team reviews everything that goes public.

> **Status:** running on a Preview environment (Cloudflare Workers + Supabase). Production has not been created. See [Environments](#environments).

---

## What it does

### Candidates

- Browse and filter jobs; every job is **reviewed before it is published**.
- **Sign in once with a phone number and a one-time code**, create an account (name, email, password), then sign in with email or phone and password. Forgotten password: a new code, then a new password.
- A CV is required before applying. Applications have a weekly quota and a clear consent step.
- **My profile** holds everything in one place: profile strength, CV, facts about the candidate (confirm or delete), applications with a progress bar, and the things waiting for an answer:
  - **Job offers**: accept or decline.
  - **Interview proposals**: pick a slot, ask for another time, or decline (apology allowed until two hours before).
  - **Replies to a recorded no-show**, within 48 hours.
- Paid internships (public once the admin opens them), onboarding after being hired, data export and deletion requests.

### Companies

- Roles: **owner**, **recruiter**, **department manager** (read-only).
- Create jobs with requirements and screening questions; applicants appear with a shortened name until they are shortlisted.
- Match results show three separate values (match, data coverage, evidence confidence), never a single score.
- Bulk moves with reasons and a 30-second undo, talent pool (with the candidate's consent), contact details unlocked after the shortlist and written to an audit log the candidate can see.
- Interviews (up to three slots), attendance, offer letters, then the **new employee file**: onboarding checklist, 30/60/90-day reviews, probation decision.
- Paid internships: programs, stipends, mentors, learning plans, deliverables.

### Admin

- Sign-in with a second factor. Overview with every queue as a link.
- Job review (publish or return with a reason), reports, appeals, data deletion requests.
- Company onboarding: leads, owner setup link (shown once), verification after a call, trials.
- Platform settings (senior admins), audit log, scheduled-job runs, launch switch for internships.

### Messages

The only message the platform sends is the **sign-in code** (WhatsApp Business Platform). Offers, interviews and replies are shown inside the candidate's profile, with a count on the header menu.

---

## How an application moves

```
submitted → under review → shortlisted → interview scheduled → offer → hired
                  │              │                 │             │
              rejected       rejected      declined / cancelled   declined
          (a reason is required)   ·   withdrawn by the candidate   ·   job closed
```

Contact details open from the shortlist on. Every decision is recorded with who made it.

---

## Architecture

A **modular monolith** in a pnpm monorepo, with the API written to run on both Node and Cloudflare Workers.

```
 Browser ──▶ Next.js web app (Arabic RTL, server actions, cookie sessions)
                 │  server side only: the browser never calls the API
                 ▼
            Hono API  ── modules ──▶ identity · candidates · jobs · applications
                 │                    interviews · post-hire · internships
                 │                    organizations · subscriptions · trust-safety · platform
                 ▼
        PostgreSQL (Supabase) ── row-level security per request context
```

| Layer | Technology |
|---|---|
| Web | Next.js 16, React 19, self-hosted Arabic fonts, deployed with OpenNext on Cloudflare Workers |
| API | Hono 4, Zod, OpenAPI as the contract (`specs/openapi`) |
| Data | PostgreSQL 16/17 on Supabase; tenant isolation by **row-level security** and `SECURITY DEFINER` functions |
| Auth | Short-lived JWTs with separate audiences for candidate, staff and admin; refresh tokens; TOTP for admins |
| Messaging | WhatsApp Business Platform (sign-in code only) |
| Files | Cloudflare R2 (private buckets) for CVs and company documents |
| Tests | `node:test` on real PostgreSQL (PGlite and CI containers), Playwright on a stand-in API |
| Tooling | pnpm workspaces, Turborepo, ESLint, Prettier, GitHub Actions |

Decisions and their reasons: [docs/adr](docs/adr/README.md). Deeper reading: [docs/architecture](docs/architecture/README.md).

### Rules the code enforces

- **Area check before any handler:** `/v1/me/*` needs a candidate token, `/v1/company|employer/*` a staff token, `/v1/admin/*` an admin token. A wrong kind of token is a `403`, and a test walks every registered route to prove it.
- Every route in the API must exist in the OpenAPI spec, and every response is checked against it in tests.
- Migrations are append-only and hashed; a scan blocks destructive SQL and committed secrets.
- Personal data is never written to logs, and the web bundle is scanned for secrets.

---

## Repository layout

```
apps/api/            Hono API (Node and Cloudflare Workers), one folder per business module
apps/web/            Next.js web app, Arabic RTL
packages/contracts/  OpenAPI loader and contract checks
packages/config/     shared TypeScript and ESLint settings
supabase/            migrations and SQL tests
specs/openapi/       API contracts
scripts/             repository checks, local database, preview helpers
docs/                architecture, decisions, product specifications, phase notes
```

---

## Getting started

You need **Node 22.13+**, **pnpm 11** (`corepack enable`) and **Docker**. Full guide: [docs/LOCAL-DEVELOPMENT.md](docs/LOCAL-DEVELOPMENT.md).

```sh
pnpm install --frozen-lockfile
pnpm setup:env   # local env files with random secrets
pnpm db:up       # local PostgreSQL built from the migrations
pnpm dev         # API on :3000, web on :3001
```

### Tests and checks

```sh
pnpm check                                   # everything CI runs. Run it before every commit
pnpm --filter recruit-server test            # API tests (add --test-concurrency=2 on small machines)
pnpm --filter @hiring/web test:e2e           # browser tests against a stand-in API
pnpm test:sql                                # SQL suites on a real PostgreSQL
```

CI (`.github/workflows/ci.yml`) runs: format and repository checks, lint, typecheck, unit and API tests, the SQL suites on PostgreSQL 16 and 17, a connection-pool isolation test, the OpenNext Worker build, and a 360 px browser smoke test. A merge to `main` deploys the Preview Workers.

---

## Environments

| Environment | Where | Notes |
|---|---|---|
| Local | Docker PostgreSQL, API on Node | [LOCAL-DEVELOPMENT.md](docs/LOCAL-DEVELOPMENT.md) |
| Preview | Cloudflare Workers (API and web) + a Supabase development project | Deployed from `main`. Migrations are applied by hand with the owner's approval |
| Production | **Not created** | Must not be created from the files in this repository yet |

Secrets are never in the repository: `wrangler secret put` for the API, local `.env.local` and `.dev.vars` files (git-ignored) for development.

---

## Documentation

| Where | What |
|---|---|
| [docs/architecture](docs/architecture/README.md) | System shape, modules, backend and data, security |
| [docs/adr](docs/adr/README.md) | Accepted architecture decisions |
| [docs/product/source](docs/product/source/) | Product specifications and screens |
| [specs/openapi](specs/openapi/) | The API contract |
| [docs/phase-4](docs/phase-4/) | Notes per delivery batch (WhatsApp, documents, internships, offers) |

## Contributing

Branches, commits, database and API rules: [CONTRIBUTING.md](CONTRIBUTING.md). In short: work on a branch, open a pull request, keep `pnpm check` green, never edit an existing migration, never commit secrets or real personal data.

## License

No license has been granted. All rights are reserved by the owners.

---

<div dir="rtl">

## نبذة بالعربي

**وظفني** منصة توظيف مصرية، بالعربي أولًا ومصممة للموبايل. المرشح بيدوّر ويقدّم ويتابع طلبه خطوة بخطوة، والشركة بتنشر وظايف متراجعة وتفرز وتقابل وتبعت عروض وتستلم الموظفين، والأدمن بيراجع كل اللي بيتنشر. الرسالة الوحيدة اللي بتتبعت هي كود الدخول، والعروض والمقابلات بتظهر جوه «ملفي» عند المرشح.

</div>
