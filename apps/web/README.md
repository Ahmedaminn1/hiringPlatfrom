# @hiring/web — Recruitment frontend

The candidate, company and admin web app of the hiring platform (working name **Plan Project Recruitment**; public brand not final).

- Framework: Next.js 16 App Router, React 19, TypeScript, Arabic RTL first ([ADR-0009](../../docs/adr/0009-web-app-arabic-rtl-first.md)).
- Hosting: Cloudflare Workers through OpenNext ([ADR-0010](../../docs/adr/0010-nextjs-on-cloudflare-adapter.md)).
- Data: the web **server** calls the API (`apps/api`, Hono) through the `API` service binding on Cloudflare, or `API_URL` locally. The browser never calls the API or the database directly ([lib/api.ts](lib/api.ts)).

## Frontend documents

| File | What it holds |
|---|---|
| [SYSTEM.md](SYSTEM.md) | Canonical design and frontend architecture rules (tokens, type, components, accessibility, security boundaries) |
| [PHASES.md](PHASES.md) | Frontend delivery phases F0–F7 and their exit gates |
| [PAGE-TRACKER.md](PAGE-TRACKER.md) | The proposed 30-screen inventory and per-screen status |
| [docs/API-COVERAGE.md](docs/API-COVERAGE.md) | Screen/action to API operation map: implemented, spec-only or missing |
| [docs/SOURCES-AND-CONFLICTS.md](docs/SOURCES-AND-CONFLICTS.md) | Sources read, their precedence, and unresolved conflicts |
| [docs/screens/01-home.md](docs/screens/01-home.md) | Home Page specification (first master screen) |
| [docs/previews/](docs/previews/) | Visual previews awaiting owner approval (sample data, not production) |

## Run locally

```bash
pnpm install
pnpm --filter recruit-server dev     # API on :3000 (needs a local DB, see docs/LOCAL-DEVELOPMENT.md)
pnpm --filter @hiring/web dev        # web on http://127.0.0.1:3001
```

Copy `.env.example` to `.env.local`. It holds only the API address; no secrets belong in this app.

## Checks

```bash
pnpm --filter @hiring/web lint
pnpm --filter @hiring/web typecheck
pnpm --filter @hiring/web build
pnpm --filter @hiring/web test:e2e   # Playwright smoke test at 360 px and desktop
pnpm check:web-bundle                # scans the client bundle for secrets
```

## Rules of work

Page by page: requirements, spec, desktop and mobile preview, owner approval, components, implementation, API integration, tests, owner acceptance. No screen is built before its preview is approved. No backend, migration or contract change is made from frontend work; those go to a separate proposal.
