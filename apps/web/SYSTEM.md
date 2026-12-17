# SYSTEM.md — Frontend design and architecture rules

Version 0.1 · 2026-12-07 · Status: **Proposed**, awaiting owner approval in phase F1.

This is the canonical rule set for `apps/web`. Each rule is marked:

- **[Confirmed]** — an approved product or architecture decision with a source in the repo.
- **[Proposed]** — from the Frontend Handoff v0.1 or this document; needs owner approval.
- **[Open]** — a known gap or conflict, listed in [docs/SOURCES-AND-CONFLICTS.md](docs/SOURCES-AND-CONFLICTS.md).

When an approved design decision changes, update this file and the component catalogue in the same change.

---

## 1. Brand

- **Direction: A — Professional & Trust.** Clean light interface, geometric, minimal, credible, friendly without being childish. [Proposed, selected by owner in handoff]
- **Logo: 01 — PP Monogram** (rounded geometric double-P, navy and teal, Plan Project wordmark, teal accent above the j, revised uppercase RECRUITMENT subtitle). **[Confirmed — approved by owner 2026-12-07, as PNG]**. Files: original `docs/brand/logo-approved-source.png` (2172×724, off-white background); web copies with transparent background in `public/brand/`: `logo-full.png` (full lockup, 592×144) and `logo-mark.png` (PP mark only, 151×144, for very narrow widths and the favicon later). **The SVG vector is still to come**; replace the PNGs with it when supplied. Never redraw, recolour or substitute the logo. Keep clear space around it; use it on white or `--surface-canvas` only until a reversed (light-on-navy) version exists.
- **Name:** the repo and API currently say «منصة التوظيف بالدليل»; the handoff says «Plan Project Recruitment». [Open]
- Joblings and the Casecoach-style board are visual inspiration only. No third-party logos, screens or assets.

## 2. Design tokens [Proposed]

**Logo colours sampled 2026-12-07** from the approved PNG (most frequent pixel in flat areas; values are ±4 per channel because the PNG is compressed — confirm from the SVG): navy `#0A2A42`, light teal `#00908E`, dark teal `#00716D`, rule teal `#46B5A5`. Navy and dark teal replace the handoff's `#13334D` and `#145A5C`. `--brand-primary` stays `#007E82` (handoff) for buttons and links because it sits between the two logo teals and is expected to pass 4.5:1 with white text; the brighter logo teal is not used for text.

Tokens live as CSS custom properties in `app/styles/tokens.css` (to be created in F1). Components use the semantic names only, never raw hex values.

| Token | Value | Purpose |
|---|---|---|
| `--brand-primary` | `#007E82` | Main action, active controls |
| `--brand-secondary` | `#00716D` | Hover, pressed, dark teal (logo's dark teal) |
| `--brand-navy` | `#0A2A42` | Headings, navigation (logo navy) |
| `--brand-teal-bright` | `#00908E` | Logo's light teal: illustrations and large shapes only, not text on white |
| `--brand-teal-line` | `#46B5A5` | Logo's rule colour: decorative lines only |
| `--neutral-light` | `#D9DFE8` | Borders, dividers |
| `--surface-canvas` | `#F7F9FA` | Page background |
| `--surface-card` | `#FFFFFF` | Cards and panels |
| `--surface-tint` | `#E5F2F2` | Hero, selected surfaces |
| `--text-primary` | `#0A2A42` | Body and headings (navy) |
| `--text-secondary` | `#536976` | Supporting text |
| `--success` | `#15803D` | Met / success |
| `--warning` | `#B45309` | Uncertain / attention |
| `--error` | `#DC2626` | Errors, not met |
| `--info` | `#2563EB` | Information |
| `--focus-ring` | `#007E82` at 3 px + 2 px offset | Keyboard focus |

Contrast check (WCAG 2.2 AA, 4.5:1 for body text) to be recorded in F1 with a tool, not asserted. Known risk: `--brand-primary` on `--surface-tint` for small text must be measured; use `--brand-secondary` there if it fails.

The current `app/globals.css` uses an older blue (`#0b5cad`) and a yellow focus ring. It is replaced by these tokens in F1, not before.

## 3. Typography [Proposed]

- Arabic: **IBM Plex Sans Arabic** (already self-hosted via `@fontsource`, weights 400 and 600). Add 700 in F1 if H1 needs bold.
- English/Latin: **Inter**, self-hosted via `@fontsource/inter` (to add in F1; no font CDN, per ADR-0009).
- SF Pro Display is not used (licence does not cover a public website).
- Logo wordmark is artwork, not a font.

| Role | Size / line height | Weight |
|---|---|---|
| H1 | 36 / 1.3 (mobile 28) | 700 |
| H2 | 28 / 1.35 (mobile 22) | 700 |
| H3 | 20 / 1.4 | 600 |
| Body | 16 / 1.7 | 400 |
| Supporting | 14 / 1.6 | 400 |
| Caption | 12 / 1.5 | 400 (never for essential info) |

Arabic needs taller line heights than Latin; tune on real text in F1.

## 4. Space, radius, elevation, grid [Proposed]

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64 px.
- Radius: 6 (chips, inputs), 8 (buttons), 12 (cards), 16 (hero panels, sheets).
- Elevation: subtle only — `0 1px 2px rgb(19 51 77 / .06)` for cards, `0 8px 24px rgb(19 51 77 / .10)` for overlays.
- Grid: 12 columns desktop (≥1024), 8 tablet (≥640), 4 mobile; content max width 1200 px; gutters 16 mobile / 24 desktop.
- Mobile first at 360 px [Confirmed: ADR-0009, rule G3].

## 5. Direction and language

- `<html lang="ar" dir="rtl">` [Confirmed: ADR-0009].
- Logical CSS properties only (`margin-inline-start`, `inset-inline-end`, `text-align: start`). No `left`/`right`. [Confirmed]
- Mixed strings (salary ranges, dates, phone numbers, Latin tool names like Canva) are wrapped in `<bdi>` or `unicode-bidi: isolate`. [Proposed]
- Product copy is Arabic. All strings in one place so English/LTR can be added later behind a new ADR. [Confirmed: G2, ADR-0009]
- Currency shown as «ج.م»; numbers formatted once, in one style, everywhere. [Confirmed: G2] Western vs Arabic-Indic digits: [Open] — current code uses `ar-EG` (Arabic-Indic); the v5 screens use Western digits.
- Dialect: existing code and specs use Egyptian Arabic («الوظايف»); the handoff uses MSA («الوظائف»). [Open]

## 6. Accessibility [Proposed standards, not a claim of compliance]

- WCAG 2.2 AA contrast; color is never the only signal (met/uncertain/not met also have an icon and a word).
- Visible focus ring on every interactive element; logical tab order in RTL.
- Every input has a visible label; errors are text, linked with `aria-describedby`, announced politely.
- Touch targets at least 44 × 44 px [Confirmed: G3].
- `prefers-reduced-motion` disables non-essential motion.
- Functional icons have an accessible name; decorative icons are `aria-hidden`.

## 7. Screen states [Confirmed: G1]

Every screen and every data block has: **loading** (skeleton, not just a spinner), **empty** (says the next step, with a button), **error** (Arabic message + «حاول تاني», keeps what the user typed), **success**. Where relevant also: permission denied, disabled, partial success, offline/slow network. A failure in one block never blanks the whole page.

## 8. Shared components (catalogue to build in F1–F2)

App shell · public navbar (with accessible mobile menu) · candidate/company/admin navigation · footer · breadcrumbs ·
Button (primary / secondary / ghost / destructive × default / hover / pressed / focus / disabled / loading) ·
Input · Search · OTP input · Select · Filter chip · Checkbox · Radio · Toggle · Field error ·
Job card · Sector card · Skill tag · Requirement row (met / uncertain / not met) · Company card · Verified badge · Quota indicator · Consent checkbox (never pre-checked) · Sticky multi-select bar · Application review · Partial-success result ·
Candidate card/table (company-only match data) · Shortlist controls · Application timeline · Interview card · Status label · Notification · Dialog · Bottom sheet · Skeleton · Pagination · Empty state · Error state.

Rules: one style per role, no one-off colours or fonts, no visual redesign of an approved master screen.

## 9. Product rules the UI must enforce [Confirmed unless marked]

Source: `docs/product/source/DEVELOPER-HANDOFF.md` §4 (5 Dec 2026 decisions) and `1-Core/for-developers/ACCEPTANCE-CRITERIA.md` (G1–G10, themselves still [Open] for formal approval).

- **No aggregate match percentage for the candidate** (G4, C1). Candidate sees each requirement as met / uncertain / not met. Applying is never locked by score, missing requirement, or experience (G5, C1, C6). Match % is company-only, a sorting/filter threshold, editable both ways (C7).
- **Weekly quota 5 in pilot**, admin-configurable; only delivered applications count; the backend is authoritative (C2).
- **Multi-job apply is in the pilot** (C9): one application and one explicit consent per company, idempotency key per application, partial success shown truthfully.
- **Fields**: two primary fields changeable every 30 days, one exploratory field for 14 days on the same quota (C4).
- **Requirements**: 2–5 essential + preferred; field-specific experience; uncertain requirement becomes a mandatory yes/no question (C6). No discriminatory requirements (age, gender, religion, marital status, appearance).
- **Salary** mandatory at publish; «يتحدد في المقابلة» is an admin-approved exception (C8). Salary statistics: median of min and of max separately, net, ≥10 jobs in 90 days, otherwise an insufficient-data state (C3, G10).
- **Verified company** means checked commercial registration + official contact. Never show the badge unless the API says so; never imply a safety guarantee.
- **Interviews**: cancel by SMS link up to 2 hours before; absence response within 48 hours; no quota penalty in the pilot; one company's opinion is never shown to another (C5).
- **Consents** are never pre-checked, show purpose, scope and text version, and are as easy to withdraw as to give (G6). Visitor SMS job alerts need a separate consent and an unsubscribe path.
- **Honest copy** (G10): no "guaranteed", no fake urgency, no live counts or statistics without a real minimum sample.
- **Irreversible actions** need a confirmation that says exactly what happens (G8).
- **No paid-internships link or section** while `internships_public_enabled = false`.
- **No company self-registration in Phase 1**: companies use the contact form (`createCompanyLead`).

## 10. Architecture and security boundaries [Confirmed: ADR-0004, ADR-0005, ADR-0007]

```
Browser ──► Next.js server (apps/web, Cloudflare Worker) ──► API (apps/api, Hono) ──► PostgreSQL (Supabase)
```

- The browser never connects to the database or the API directly; no DB credentials, service keys or API tokens in client bundles (`pnpm check:web-bundle` enforces).
- Identity comes from the verified token only. The frontend never sends `candidate_id` or `company_id` as authority; the API ignores them anyway.
- The frontend does not change the session/token design. The cookie and refresh strategy for the web app is still to be agreed with the backend before the login screen (F2). [Open]
- OpenAPI in `specs/openapi/*.yaml` is the contract (ADR-0007). Types are derived from it where feasible. No invented endpoints.
- Mock adapters live in a separate module, are labelled, and are disabled in production builds.
- Environment-specific API addresses; development never writes to production.
- Do not log sensitive data (phone numbers, CV content, tokens) in the web server's logs.

## 11. Proposed folder layout (inside the existing app) [Proposed]

```
apps/web/
  SYSTEM.md  PHASES.md  PAGE-TRACKER.md  README.md
  docs/              screen specs, API coverage, sources and conflicts, previews
  public/            approved assets only (public/brand: approved logo PNGs)
  app/               routes and layouts (App Router)
    styles/          tokens.css and base styles
  components/        primitives and shared patterns
  features/          public, auth, candidate, company, admin
  lib/api/           typed API client and contract adapters (server only)
  lib/auth/          session integration (after the session contract is agreed)
  lib/mocks/         labelled mock adapters, dev only
  types/             contract-derived types
  e2e/               Playwright tests
```

The existing `lib/api.ts` and `lib/labels.ts` move into `lib/api/` in F1 without behaviour change.
