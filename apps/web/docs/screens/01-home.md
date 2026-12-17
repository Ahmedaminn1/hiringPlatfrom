# Screen 01 — Home Page

Version 0.1 · 2026-12-07 · State: **Design Review** (spec + preview awaiting owner approval). Nothing is implemented from this spec yet.

Preview: [../previews/home-v0.2.html](../previews/home-v0.2.html) (v0.2 adds the approved logo and logo colours) · desktop and mobile screenshots in [../previews/](../previews/).

## 1. Purpose

Help a visitor understand the platform in seconds, find relevant job fields and the latest real jobs, and give companies a clear way to reach the team. It becomes the **master design** for the screens after it.

- Roles: guest (primary), logged-in candidate (same page, navbar changes), company contact (form).
- Comes from: direct visit, search, shared links.
- Goes to: `/jobs` (search, filtered by `q` or `category`), job details `/jobs/[slug]` (screen 08), login (04), company contact form (dialog on this page).

## 2. Sections (top to bottom, RTL)

| # | Section | Content | Data | Rules |
|---|---|---|---|---|
| 1 | Navbar | Approved logo (`public/brand/logo-full.png`; mark only below 340 px) · «الوظائف» · «للشركات» · «تسجيل الدخول» | Session (later) | Mobile: logo + menu button opening an accessible menu (focus trap, Esc closes). Logged-in: «حسابي» instead of «تسجيل الدخول». |
| 2 | Hero | H1 «فرصتك الجاية تبدأ من هنا.» · line «اكتشف الوظائف المناسبة لخبرتك ومهاراتك» · search field (job title or field) · button «ابحث» | — | Submits GET `/jobs?q=`. No promises, no counts. Empty submit goes to `/jobs`. |
| 3 | Sectors | H2 «استكشف مجالات العمل» · cards with name_ar, short icon | listCategories | Order from `category_settings` (focus first). Card → `/jobs?category=…`. No job counts per card (G10). Do not imply all sectors are live. |
| 4 | Latest jobs | H2 «أحدث الوظائف» · up to 6 job cards · link «كل الوظائف» | listPublicJobs `limit=6` | Published, not expired, active company only (backend). Card: title, company name (or «شركة غير معلنة»), city · employment type · workplace, salary range + basis when present, published relative date. **No verified badge** (no field yet). **No percentage.** |
| 5 | How it works | 4 steps: explore jobs · review each job's requirements · apply · follow your application | static | Copy promise allowed by AC §1: «تابع حالة طلبك، واعرف آخر تحديث من الشركة». No guaranteed reply. |
| 6 | Trust & safety | 3 points: verified companies (what it means exactly), your data and consents, report a job | static | «متحقق منها» = commercial registration + official contact checked; not a safety guarantee. Link to privacy (page TBD). |
| 7 | For companies | H2 + 1 line + button «تواصل معانا» opening the contact form | createCompanyLead | Fields: company name, contact name, mobile, need (email optional). No self-registration in Phase 1. Response time text only if a real figure is approved. |
| 8 | Footer | Logo · links: الوظائف, للشركات, الخصوصية, الشروط, تواصل معنا · © year + name | static | No invented phone, email, address or legal text. Privacy/terms link to placeholders until legal text exists. No internships link while `internships_public_enabled = false`. |

## 3. States

| Block | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Sectors | 6 skeleton cards | Hide the section | Hide the section (page continues) | Cards |
| Latest jobs | 6 skeleton job cards | «لسه مفيش وظايف منشورة دلوقتي.» + button «شوف كل الوظائف» (visitor alert sign-up only once its endpoint exists) | «مقدرناش نحمّل الوظائف دلوقتي.» + «حاول تاني»; rest of page renders | Up to 6 cards + «كل الوظائف» |
| Company form | Button loading, fields disabled | — | Inline message, **input kept**, retry | «اتستلم. فريقنا هيتواصل معاك.» (no time promise) |
| Search | — | Empty query goes to `/jobs` | — | Navigate |

The page is server-rendered; jobs are read per request (`force-dynamic`, as `/jobs` already does). Sectors can be cached for a short time once listCategories exists.

## 4. Responsive

- **≥1024 px:** navbar in one row; hero is text + search on a tinted panel with an abstract geometric graphic (no stock photos); sectors 6 per row (2 rows for 12); jobs 3 × 2 grid; how-it-works 4 columns; trust 3 columns; company band full width.
- **640–1023:** sectors 3 per row; jobs 2 per row; steps 2 × 2.
- **<640 (360 first):** menu button; hero stacks (headline, line, full-width search, full-width button); sectors 2 per row; jobs 1 per row; steps and trust stacked; company CTA full-width button. No horizontal scroll at 360 px.

## 5. Accessibility

Single H1; sections are landmarks with headings; search has a visible label; job cards are one link each (title as the accessible name) with no nested links; contact form fields labelled, errors announced; 44 px targets; focus visible; mixed-direction strings in `<bdi>`.

## 6. Acceptance scenarios

1. Visitor opens `/` with jobs available: sees hero, sectors in `category_settings` order, 6 latest jobs, no percentage anywhere, no verified badge.
2. API down: hero, sectors (if loaded), steps, trust, company band and footer still show; jobs block shows its error and retry.
3. No published jobs: empty message with link to `/jobs`; no fake jobs.
4. Search «سوشيال» → `/jobs?q=سوشيال`. Sector card «حسابات» → `/jobs?category=accounting`.
5. Company form: required fields enforced; network error keeps all input; success shows the received message without a time promise.
6. 360 px: no horizontal scroll; all targets ≥44 px; menu opens and closes by keyboard.
7. Smoke test passes (Arabic, RTL, font self-hosted, no foreign requests, no `%` in candidate view).

## 7. API dependencies

See [../API-COVERAGE.md](../API-COVERAGE.md) §2. Ready: listPublicJobs. Missing for full integration: listCategories (spec only), createCompanyLead (spec only, no table), visitor job alerts (missing), company verification field on PublicJob (missing). Until then the implementation uses a **labelled dev-only mock** for categories and the company form, disabled in production, or hides those blocks — owner to choose (question Q4).

## 8. Open questions for the owner

- **Q1** ~~Logo~~ approved 2026-12-07 (PNG; SVG still wanted). Public brand name: the logo says «Plan Project Recruitment»; confirm it is also the name in page titles and copy (repo currently uses «منصة التوظيف بالدليل»).
- **Q2** Copy register: Egyptian («الوظايف») as in the specs and current code, or MSA («الوظائف») as in the handoff?
- **Q3** Digits: Western (12,000) as in v5 screens, or Arabic-Indic (١٢٬٠٠٠)?
- **Q4** Until listCategories and createCompanyLead exist: hide those blocks in production, or ask the backend to build them first (both are small)?
- **Q5** Which sectors are open in the pilot? (Show all 12, or only the focus track, or only social media?)
