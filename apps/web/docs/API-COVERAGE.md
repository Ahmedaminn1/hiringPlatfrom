# API coverage matrix

Version 0.1 · 2026-12-07 · Checked against `feature/recruitment-frontend` at base `a096440` (phase-1/adopt-foundation after PR #1).

**How this was checked:** route registrations in `apps/api/src/routes/*.ts` (what is implemented) and `specs/openapi/*.yaml` (the contract). Nothing here was run against a deployed backend.

Status legend:
- **Implemented** — route exists in `apps/api` and is in the OpenAPI contract.
- **Spec only** — in OpenAPI, no route in `apps/api` yet.
- **Missing** — needed by a screen, not in the contract either.

All API paths are under `/v1`. The browser never calls them: the Next.js server does (`lib/api.ts`).

## 1. Implemented routes today (whole API)

| Method + path | operationId | Auth | Spec file |
|---|---|---|---|
| GET `/v1/public/jobs` | listPublicJobs | none | openapi.yaml |
| POST `/v1/auth/otp/request` | requestOtp | none | openapi.yaml |
| POST `/v1/auth/otp/verify` | verifyOtp | none | openapi.yaml |
| POST `/v1/auth/staff/login` | staffLogin | none (+TOTP for admin) | openapi.yaml |
| POST `/v1/auth/refresh` | refreshSession | refresh token | openapi-growth.yaml |
| POST `/v1/auth/logout` | logout | refresh token | openapi-growth.yaml |
| GET `/v1/plans` | listPlans | none | openapi-growth.yaml |
| GET `/v1/me/application-quota` | getMyApplicationQuota | candidate | openapi-growth.yaml |
| GET `/v1/employer/subscription` | getMySubscription | company | openapi-growth.yaml |
| GET `/health/live`, `/health/ready` | — | none | — |

Everything else in the four OpenAPI files (about 100 operations across candidate, company, admin, pilot, webhooks) is **spec only**.

## 2. Home Page (screen 01)

| Section / action | Operation | Method + path | Auth | Response used | Status | Error behaviour |
|---|---|---|---|---|---|---|
| Latest jobs | listPublicJobs | GET `/v1/public/jobs?limit=6` | none | `items[]` (PublicJob), `next_cursor` | **Implemented** | Section shows its own error state; rest of page renders (AC §1) |
| Hero search submit | — (navigation) | `/jobs?q=…` (web route) | none | — | Web route exists | — |
| Sector cards | listCategories | GET `/v1/public/categories` | none | `[{category, track, name_ar}]` ordered by `category_settings` | **Spec only** | Fallback: hide section or show static list? see open question Q4 |
| Sector card click | — (navigation) | `/jobs?category=…` | none | — | Web route accepts `category` | — |
| Company contact form | createCompanyLead | POST `/v1/public/company-leads` | none | 202 | **Spec only**; no `company_leads` table | Form must keep input on error, never fake success |
| Empty jobs: "leave your number" | — | grantConsent is candidate-only; no visitor alert endpoint | none | — | **Missing** | Hide the sign-up until the endpoint exists |
| Verified badge on job card | — | PublicJob has **no** verification field | — | — | **Missing field** | Do not show any badge |

## 3. Contract issues found while mapping

1. **PublicJob has no company verification field.** The handoff and v5 screens show «متحقق منها» on job cards. Needs a backend field (e.g. `company_verified: boolean`) before the badge can appear. Until then: no badge.
2. **`FitHint.match_score` on `getPublicJob`** is returned to candidates. Decision C1/G4 says the candidate must never see a percentage. Frontend will not render it; the backend should drop it from the candidate response. Proposal for the backend thread.
3. **Path prefix mismatch:** `openapi.yaml` uses `/company/...`, `openapi-growth.yaml` and the implemented route use `/employer/...`. Needs one convention before company screens (F4).
4. **Facet counts** from `listPublicJobs` are live counts. Under G10, the Home page does not show counts per sector unless a minimum sample is defined.
5. **Web session contract** (where the web server keeps access/refresh tokens, cookie flags, CSRF) is not documented yet; needed before screen 04.

## 4. Other screens

To be filled screen by screen when each is Specified. [PAGE-TRACKER.md](../PAGE-TRACKER.md) lists the main operations per screen and whether any are implemented.
