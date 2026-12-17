# Screen comparison: newspaper workspace and upstream main

Compared on 15 December 2026. Upstream main snapshot: `b8428599db4b046ac669a5c9b693049363d64742` (FETCH_HEAD). Local baseline: `0a30cf73ca7085cc8563331a886177a0f1546892`, plus the current uncommitted working tree. This compares route files and their source, not a visual or end-to-end acceptance audit. A matching route does not prove identical features or behavior.

## Findings

- Upstream has 61 page files; all 61 also exist locally. The local workspace has 65, including 4 extra page files.
- 5 shared page files are byte-identical to upstream; 56 differ. Shared components, CSS, APIs, and server actions may differ even when a page file is identical.
- Local-only screens: article index and article details; freelance marketplace; salary detail pages.
- The local public home, jobs, job detail, internship list, company-join and employer-login screens have newspaper-specific presentation. Their exact workflows require separate functional testing against upstream.
- Upstream includes broad Arabic/English support across candidate, company and admin screens; local language support is partial. User-generated job text is not guaranteed translated by either implementation.
- Upstream includes a notification bell and applicant count. Local has a newspaper-styled bell and applicant count implementation, with a distinct local migration and count semantics; verify database migrations and tests before integration.
- Upstream's professional light/dark redesign is not the local newspaper design. Do not copy its global styles over the newspaper theme.
- Salary values on the local home page are largely demonstrative; SEO has a separately attributed external estimate and a long-term forecast. These are not a live local market feed.
- Preview/production parity is not established by this file comparison, and no deployment was performed.

## Screen-by-screen highlights

| Screen | Upstream main | Newspaper workspace |
| --- | --- | --- |
| Home `/` | Professional light/dark layout; six latest jobs; reference salary links; Arabic/English UI. | Newspaper masthead and animated ticker; up to nine jobs; employer newspaper feature; salary table with mostly sample data; partial English. |
| Jobs `/jobs` | Professional design and translated interface. | Newspaper classified layout, client-side filters and job cards; applicant counts use the local API field. |
| Job details `/jobs/[slug]` | Translated UI labels, with company-provided content still sourced from the job record. | Newspaper article and sidebar; partial English and a translation for the specific demo listing. Other company-entered descriptions can remain Arabic. |
| Internships `/internships` | Paid programs and public places with translated UI. | Newspaper presentation and a separate client-side browser; verify filtering and data states against main. |
| Employer sign-in and joining | Existing company onboarding forms, translated on main. | Letter-themed screens; local copy and styling differ. Company account provisioning remains its existing flow. |
| Candidate profile, applications, onboarding, privacy | Existing candidate flows and translated UI. | Same routes present; most have not been individually audited or redesigned as newspaper screens. Partial English. |
| Employer dashboard, hiring, employees, internships, team | Existing operational screens and translated UI. | Same route files exist, but the upstream bilingual changes and theme have not been comprehensively merged. |
| Admin queues, companies, settings, audit | Existing administrative screens and translated UI. | Same routes exist; behavior and permissions have not been compared end to end. |
| Articles and freelance | No corresponding page route in this main snapshot. | Local-only article index/details and freelance marketplace. |
| Salary details | No corresponding page route in this main snapshot. | Local-only salary detail pages with illustrative chart and SEO source details. |

## Route inventory

| Route | Local page compared with upstream main |
| --- | --- |
| `/a/[token]` | Identical page source |
| `/admin/appeals` | Page source differs |
| `/admin/audit` | Page source differs |
| `/admin/companies/all` | Page source differs |
| `/admin/companies` | Page source differs |
| `/admin/deletions` | Page source differs |
| `/admin/internships` | Page source differs |
| `/admin/jobs` | Page source differs |
| `/admin/login` | Page source differs |
| `/admin` | Page source differs |
| `/admin/reports` | Page source differs |
| `/admin/runs` | Page source differs |
| `/admin/settings` | Page source differs |
| `/articles/[slug]` | Local only |
| `/articles` | Local only |
| `/companies/join` | Page source differs |
| `/employer/appeals` | Page source differs |
| `/employer/applications/[id]/offer` | Page source differs |
| `/employer/applications/[id]` | Page source differs |
| `/employer/audit-log` | Page source differs |
| `/employer/dashboard` | Page source differs |
| `/employer/employees/[id]/onboarding` | Page source differs |
| `/employer/employees/[id]/probation` | Page source differs |
| `/employer/employees` | Page source differs |
| `/employer/employees/template` | Page source differs |
| `/employer/forgot` | Page source differs |
| `/employer/hidden-jobs` | Page source differs |
| `/employer/hire-results` | Page source differs |
| `/employer/internships/[id]/edit` | Page source differs |
| `/employer/internships/[id]` | Page source differs |
| `/employer/internships/new` | Page source differs |
| `/employer/internships` | Page source differs |
| `/employer/internships/tracker` | Page source differs |
| `/employer/jobs/[id]/edit` | Page source differs |
| `/employer/jobs/[id]` | Page source differs |
| `/employer/jobs/[id]/shortlist` | Page source differs |
| `/employer/jobs/new` | Page source differs |
| `/employer/login` | Page source differs |
| `/employer` | Page source differs |
| `/employer/subscription` | Page source differs |
| `/employer/talent-pool` | Page source differs |
| `/employer/team` | Page source differs |
| `/employer/verification` | Page source differs |
| `/freelance` | Local only |
| `/i/[token]` | Identical page source |
| `/internships/[id]/apply` | Page source differs |
| `/internships` | Page source differs |
| `/jobs/(list)` | Page source differs |
| `/jobs/[slug]/apply` | Page source differs |
| `/jobs/[slug]` | Page source differs |
| `/jobs/[slug]/report` | Page source differs |
| `/login` | Page source differs |
| `/me/account` | Page source differs |
| `/me/applications/[id]/talent-pool` | Page source differs |
| `/me/applications` | Page source differs |
| `/me/internships` | Page source differs |
| `/me/onboarding` | Page source differs |
| `/me/privacy` | Page source differs |
| `/me/profile` | Page source differs |
| `/o/[token]` | Identical page source |
| `/` | Page source differs |
| `/privacy` | Identical page source |
| `/salaries/[slug]` | Local only |
| `/staff/setup/[token]` | Page source differs |
| `/terms` | Identical page source |
