# PHASES.md — Frontend delivery phases

Version 0.1 · 2026-12-07 · Status: **Proposed** (from Frontend Handoff v0.1).

These are **frontend delivery** phases. They are not the product phases (Core MVP, Voice Interview, First 90 Days, Internships) and not the backend roadmap phases in `docs/phase-0/IMPLEMENTATION-ROADMAP.md`. Future product phases stay out of scope until approved.

| Phase | Scope | Exit gate | Status |
|---|---|---|---|
| **F0** | Repo inspection, branch, workspace, docs, stack decision, API coverage map | Owner approves setup and contract map | **In review** |
| **F1** | Visual foundations: tokens, typography, grid, RTL, logo usage, component primitives | Design foundation approved | Not started |
| **F2** | Public and auth screens 01–04 | Master Home approved; public flow and auth states reviewed | Home spec + preview in review |
| **F3** | Candidate screens 05–16 | Core candidate journey approved and tested against available contracts | Not started |
| **F4** | Company screens 17–25 | Company journey, authorization and match visibility verified | Not started |
| **F5** | Admin screens 26–30 | Moderation and permissions verified | Not started |
| **F6** | Cross-flow responsive/accessibility, integration, error states, E2E, security QA | No critical defects; acceptance matrix verified | Not started |
| **F7** | Staging deployment and handoff | Owner approval, staging smoke tests, rollback plan | Not started |

## Rules

- Responsive and accessibility work happens on every page, not only in F6. F6 is cross-flow validation.
- API integration happens screen by screen as endpoints exist. A screen whose endpoint is missing can be built against a labelled mock but is not "Integrated" until tested against a safe, verified backend.
- A phase is never marked done from mock screenshots alone.
- Per screen: requirements → UI/UX spec → desktop + mobile preview → **owner approval** → components → implementation → API integration → tests → **owner acceptance**.
- No production deploy, merge, schema change, or redesign of an approved screen without owner approval.

## Dependencies on backend work

The frontend cannot finish a screen whose API is missing. Current gaps that block Phase F2 integration (detail in [docs/API-COVERAGE.md](docs/API-COVERAGE.md)):

- `GET /v1/public/categories` (listCategories) — in spec, not implemented.
- `POST /v1/public/company-leads` (createCompanyLead) — in spec, not implemented; no `company_leads` table.
- Visitor SMS job-alert sign-up with `job_alerts` consent — no public endpoint.
- Web session contract (cookie vs bearer, refresh, CSRF) for the login screen.
