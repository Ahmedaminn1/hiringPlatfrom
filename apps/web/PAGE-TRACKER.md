# PAGE-TRACKER.md — Screen inventory and status

Version 0.1 · 2026-12-07 · Status: **Proposed** inventory (Frontend Handoff v0.1). IDs are design-tracking IDs, **not** URL routes. One screen may hold several modes (guest and logged-in sector views can share one route/component).

States: Planned → Specified → Design Review → Design Approved → Implemented → Integrated → QA Passed → Accepted. "Mocked" is noted separately from "Integrated".

Source references: `1-Core/screens/*` = Phase 1 HTML/PNG mocks (older); `screens-v5/*` = latest sector-page reference (5 Dec). Both under `docs/product/source/1-Core/`.

| ID | Screen | Group | Source | Route proposal | Main API operations | API ready? | Pilot scope | State |
|---|---|---|---|---|---|---|---|---|
| 01 | Home Page | Public | `screens/Home.*`, AC §1 | `/` | listPublicJobs, listCategories, createCompanyLead | Partial | Yes | **Design Review** |
| 02 | Sectors / fields | Public | AC §1–2 | `/sectors` | listCategories | No | Yes | Planned |
| 03 | Sector Page (guest) | Public | `screens-v5/*` | `/sectors/[category]` | listPublicJobs (category), getSectorStats (growth spec) | Partial | Yes | Planned |
| 04 | Login / SMS OTP | Auth | AC, ADR-0005 | `/login` | requestOtp, verifyOtp, refresh, logout | Yes (API); web session contract open | Yes | Planned |
| 05 | Profile Setup | Candidate | `screens/Profile.*` | `/onboarding` | updateMyProfile, uploadMyFile, getExtraction, confirmOrCorrectFact | No | Yes | Planned |
| 06 | Candidate Dashboard | Candidate | `screens-v5/01-Home` | `/me` | getMyProfile, listMyApplications, getMyApplicationQuota | Partial (quota only) | Yes | Planned |
| 07 | Sector Page (logged in) | Candidate | `screens-v5/01-Home`, `03-Multi` | `/sectors/[category]` | listPublicJobs, candidate fields | Partial | Yes | Planned |
| 08 | Job Details | Candidate | `screens-v5/04-Details`, `12-MobileDetails` | `/jobs/[slug]` | getPublicJob (fit_hint) | No | Yes | Planned |
| 09 | Application Review | Candidate | `screens-v5/13-MobileForm`, `03-Multi` | `/apply` | createApplication, grantConsent | No | Yes | Planned |
| 10 | Application Result | Candidate | v5 multi-apply | `/apply/result` | createApplication (partial success) | No | Yes | Planned |
| 11 | My Applications | Candidate | `screens/MyApplications.*` | `/me/applications` | listMyApplications, withdrawApplication | No | Yes | Planned |
| 12 | Interview Scheduling | Candidate | `screens/InterviewManage.*`, `screens-v5/17-Absence` | `/i/[token]` | getInterviewByLink, actOnInterviewByLink | No | Yes | Planned |
| 13 | My Profile | Candidate | `screens/Profile.*` | `/me/profile` | getMyProfile, updateMyProfile | No | Yes | Planned |
| 14 | My Consents | Candidate | `screens/Consent.*` | `/me/consents` | listMyConsents, grantConsent, withdrawConsent, listWhoViewedMyData | No | Yes | Planned |
| 15 | Objections | Candidate | `screens/Appeal.*` | `/me/appeals` | listMyAppeals, createAppeal | No | Yes (simple) | Planned |
| 16 | Application Quota | Candidate | AC §17 | part of 06/08 | getMyApplicationQuota | Yes | Yes | Planned |
| 17 | Company Dashboard | Company | `screens/V2Dashboard.*` | `/company` | getCompanyDashboard | No | Yes | Planned |
| 18 | Company Verification | Company | growth/trust PDF | `/company/verification` | (growth spec) | No | Yes | Planned |
| 19 | Create Job | Company | `screens/V2PostJob.*`, `screens-v5/09-CompanyConditions`, `19-Rules` | `/company/jobs/new` | createJob, updateJob, submitJobForReview | No | Yes (social-media template) | Planned |
| 20 | Applicants List | Company | `screens/Applicants.*`, `screens-v5/18-CompanyApplicants` | `/company/jobs/[id]/applicants` | listJobApplications, bulkChangeStage | No | Yes | Planned |
| 21 | Candidate Profile | Company | `screens/Candidate.*` | `/company/applications/[id]` | getApplicationForCompany, unlockContact | No | Yes | Planned |
| 22 | Shortlist | Company | `screens/V2Shortlist.*` | `/company/jobs/[id]/shortlist` | getShortlist | No | Yes | Planned |
| 23 | Talent Bank | Company | `screens/TalentPool.*` | `/company/talent` | getReadyCandidates | No | **Deferred after pilot** | Planned |
| 24 | Subscription & Payment | Company | growth PDF | `/company/subscription` | getMySubscription, listPlans | Partial | Gated: manual subscriptions only, no payment gateway | Planned |
| 25 | Company Settings | Company | `screens/Settings.*` | `/company/settings` | — | No | **Deferred** (owner only in pilot) | Planned |
| 26 | Admin Dashboard | Admin | `screens/Admin.*` | `/admin` | (admin spec) | No | Yes | Planned |
| 27 | Job Moderation | Admin | `screens/Admin.*` | `/admin/jobs` | (admin spec) | No | Yes | Planned |
| 28 | Company Verification | Admin | growth PDF | `/admin/verification` | (growth spec) | No | Yes | Planned |
| 29 | Reports & Complaints | Admin | TRUST-SAFETY-SPEC | `/admin/reports` | (trust spec) | No | Yes | Planned |
| 30 | Platform Settings | Admin | — | `/admin/settings` | (admin spec) | No | Yes | Planned |

## Sub-screens and states still to map

From the sources, these need a screen or an explicit sub-screen after source review: mobile filters sheet (`screens-v5/10-MobileList`), experience warning (`05-Experience`), unmet-essential notice without lock (`06-UnmetBasic`), absence response (`17-Absence`), report a job / company, hidden job state, visitor SMS job-alert consent, interest checks (`answerInterestCheck`), data export and deletion requests, staff/admin login with TOTP.

Screens 05/06 of v4 (the candidate percentage and the "you can't apply" message) are **removed** by decision C1 and must not be built.

## Per-screen record (filled when a screen is Specified)

Source · role · route · design link/version · component dependencies · API operation IDs · acceptance criteria · responsive states · implementation status · tests · blockers · owner approval (date).

### 01 Home Page
- Spec: [docs/screens/01-home.md](docs/screens/01-home.md)
- Preview: [docs/previews/home-v0.2.html](docs/previews/home-v0.2.html) (+ desktop and mobile PNGs) · live: https://claude.ai/artifact/TzUjbS3gPB1PPo57poihco
- Logo: approved PNG in use (v0.2); SVG pending.
- Blockers: listCategories and createCompanyLead not implemented; visitor job-alert endpoint missing; copy dialect decision.
- Owner approval: pending.
