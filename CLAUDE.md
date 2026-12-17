# Wuzzafny (وظفني): working rules

Egyptian recruitment platform. Arabic first (RTL), English second. pnpm monorepo: `apps/web` (Next on Cloudflare), `apps/api` (Hono Workers), `supabase/migrations`.

## The site must look hand-made, not AI-generated

The product is judged by job seekers and companies in Egypt. Nothing on screen should read as "made by an AI tool".

Visual rules
- No purple/blue gradients, glowing blobs, glassmorphism, or gradient-filled text. No stock "hero with floating cards" look.
- No emoji as icons or as decoration in the UI. Use the project's own icon set (`app/icons`) or plain text.
- Don't wrap everything in the same rounded white card with a soft shadow. Vary structure the way a designer would: rules, columns, dense lists, real hierarchy.
- Keep the established visual language (paper, ink, the Wuzzafny green) and the fonts already in use. Do not introduce a new palette or font without being asked.
- Real content only: no lorem ipsum, no "Acme", no fake testimonials, no invented statistics. Empty states say what to do next.
- Small, specific details beat decoration: correct Arabic numerals/dates, real city names, honest salary wording.

Copy rules
- Write Arabic the way an Egyptian recruiter would say it: short, direct, colloquial where the product already is. No marketing filler ("revolutionize", "seamless", "unlock", "empower", "leverage"). No "Welcome to the future of hiring".
- No sparkle/robot/"AI-powered" labels unless a feature really is AI and the user needs to know.
- Every Arabic string used in the UI has an English entry in `apps/web/lib/i18n/en.ts` (check: `node scripts/check-i18n.mjs`).

Never leave AI traces in what users or the public can see
- No "Generated with…", "Built with Claude" or similar in the site, emails, error pages, metadata or page source.
- No AI-style code comments or text in shipped HTML/CSS/JS (no "// Here's the…", no step-by-step narration in comments). Comments explain why, briefly.
- Commit messages and PR text: plain, specific, human wording. (Attribution lines are the owner's choice: do not add or remove them unless asked.)

## Engineering rules

- Security first: never print or commit secrets (`.env*`, tokens, passwords, TOTP secrets, setup links). Server secrets live in Cloudflare/GitHub, typed by the owner.
- Production is deployed only by the protected GitHub workflow with the owner's approval. Never deploy or point DNS from a laptop.
- Migrations: never edit a frozen one; add a new one. Applying to Preview needs the owner's approval (`supabase db push --remote=hcgkcjjtbtvclhrkmbyd`, dry run first, then `node scripts/check-preview.mjs`).
- `localhost` uses the Preview API (`pnpm dev:preview`): it writes the real Preview database, so use demo accounts only.
- Use pnpm 11.29.0 (`npx -y pnpm@11.29.0 …`).
- Before a PR: `npx prettier --check apps specs scripts`, `node scripts/check-i18n.mjs`, `node scripts/check-migrations.mjs`, `tsc --noEmit` in `apps/web` and `apps/api`, eslint, and the Playwright suites touched (`cd apps/web && npx playwright test <specs>`).
- Merging: the owner says "ادمج PR N"; wait for all required checks to be green first.
