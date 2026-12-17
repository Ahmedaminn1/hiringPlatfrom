# Gates: user flow audit

Scope: audit candidate, employer, job and admin user flows; distinguish fake API tests from real integration.

- [x] G1: Inventory the existing browser and API suites. Evidence: report and test directories.
- [ ] G2: Browser results complete and documented. All 400 cases were started but server teardown hung and no final summary was produced; several old selectors need updating.
- [x] G3: API tests run. Evidence: 290 passed, 0 failed, PGlite.
- [ ] G4: Real end-to-end API and database flow in a safe isolated environment. Not performed.
- [x] G5: Document findings and limitations. Evidence: user-flow-audit-2026-12-15.md.
