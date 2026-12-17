# Sources and conflicts

Version 0.1 · 2026-12-07

## 1. Sources and precedence

Higher rows win where they disagree. "Read" means read for this F0 pass; "Located" means found but not fully read yet.

| # | Source | Path | Version / date | F0 status |
|---|---|---|---|---|
| 1 | Owner decisions in chat (Frontend Handoff v0.1) | project thread, 2026-12-07 | 0.1 | Read |
| 2 | Developer handoff §4 decisions C1–C9 | `docs/product/source/DEVELOPER-HANDOFF.md` | 5 Dec 2026 | Read §3, §4, §15 |
| 3 | Architecture decisions | `docs/adr/0001–0012` | 6 Dec 2026 | Read 0009; others located |
| 4 | Acceptance criteria (G1–G10, screen §1) | `docs/product/source/1-Core/for-developers/ACCEPTANCE-CRITERIA.md` | — | Read G1–G10 and §1 Home |
| 5 | OpenAPI contract | `specs/openapi/openapi.yaml`, `openapi-growth.yaml`, `openapi-post-hire.yaml`, `openapi-internships.yaml` | 0.6.0 | Paths mapped; Home operations read |
| 6 | Implemented API | `apps/api/src/routes/*.ts` | `a096440` | Read |
| 7 | Sector page v5 screens | `docs/product/source/1-Core/for-developers/screens-v5/` | 5 Dec 2026 | `01-Home.png` viewed; others located |
| 8 | Growth & trust screens | `.../screens-growth/` | — | Located |
| 9 | Sector PDFs (v4, v5, growth & trust, social media) | `docs/product/source/pdf/` | — | Located, not read in F0 |
| 10 | Phase 1 screen mocks | `docs/product/source/1-Core/screens/` | older | `Home.png` viewed |
| 11 | Tech spec, gaps, trust & safety, legal | `.../TECH-SPEC-v0.6.md`, `GAPS-AND-PRIORITIES.md`, `TRUST-SAFETY-SPEC.md`, `LEGAL-CHECKLIST.md` | — | Located |
| — | Master Product Blueprint v1.6 | — | — | **Missing from repo** (referenced by openapi.yaml) |
| 0 | Approved PP Monogram logo | `apps/web/docs/brand/logo-approved-source.png` | approved 2026-12-07 (PNG) | Colours sampled into SYSTEM.md; **SVG still missing** |
| — | Casecoach-style design board | — | — | Not in repo; palette taken from the handoff text |

## 2. Conflicts and gaps

| ID | Topic | Source A | Source B | Frontend position until resolved |
|---|---|---|---|---|
| F-01 | Frontend folder | Handoff: `frontend/` | Repo convention: pnpm workspace `apps/*`, existing `apps/web` (Next.js) | **Use `apps/web`** (handoff allows following the workspace convention). Nothing moved. |
| F-02 | Backend framework | Handoff §9: Fastify | Repo: Hono (ADR-0002) | Repo wins; docs say Hono. |
| F-03 | Brand name | Handoff: Plan Project Recruitment | Repo/API title: منصة التوظيف بالدليل | Placeholder; owner to confirm public name. |
| F-04 | Copy dialect | Handoff: MSA («الوظائف») | Existing code + specs: Egyptian («الوظايف») | Preview uses handoff hero copy; **owner to choose** one register for the whole product. |
| F-05 | Digits | `lib/labels.ts`: `ar-EG` (Arabic-Indic ٠١٢) | v5 screens: Western digits (12,000) | Preview uses Western digits as in v5; owner to confirm. |
| F-06 | "Latest jobs" card verified badge | Handoff / v5 show «متحقق منها» | PublicJob has no verification field | No badge until the API exposes it. |
| F-07 | Match score to candidate | C1, G4: never | `FitHint.match_score` in getPublicJob response | Never render; propose backend removal. |
| F-08 | Company entry | Handoff: "For Companies" CTA | AC §1: contact form only, no self-registration in Phase 1 | CTA opens the contact form (createCompanyLead). |
| F-09 | Visitor job alerts | Handoff + AC §1 empty state | No public endpoint | Do not show the sign-up until an endpoint and consent text exist. |
| F-10 | Sectors shown on Home | Handoff: social media, sales, tech, customer service, accounting, design | DB taxonomy: 12 categories, 6 "focus" + 6 "office"; no "technology" category | Use the real taxonomy from listCategories; no "technology" card. Which are open in the pilot is unknown. |
| F-11 | Company path prefix | openapi.yaml `/company/...` | openapi-growth + code `/employer/...` | Raise before F4. |
| F-12 | v5 "01-Home" | Named Home | It is the **logged-in sector page**, not the public home | Mapped to screens 06/07, not 01. |
| F-13 | Typical response time | AC §1: no promise unless real data | PublicJob `typical_response_days` (null = no promise) | Show only when non-null; Home does not show it in v0.1. |
| F-14 | G1–G10 | Used as rules everywhere | Marked "proposed, not yet approved" in DEVELOPER-HANDOFF §15 | Treated as binding for the frontend; owner approval still open. |
