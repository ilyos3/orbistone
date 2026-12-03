# ORBISTONE Implementation Roadmap & Status

**Status checked:** 2026-12-03
**Overall:** The application runs locally, but it is not production-ready. Important screens and calculation modules exist; several product workflows are still demo-only, non-persistent, or incomplete.

## What is verified today

- The Next.js App Router application starts at `localhost:3000`; `/api/health` responds.
- `/api/health` reports `supabaseConfigured: false` and a `demo-seed` market provider. No secret values were read.
- CSV, XLSX, XLS, and text-based PDF uploads can be parsed and previewed. PDF statements are not OCR'd, and parsed values need user review.
- Three Supabase migration files are committed. Whether they have been applied to any project is unknown.
- Calculation modules and a calculation assertion file exist, but `package.json` has no test command.
- A generic catch-all route renders `SubpageWorkbench` for routes without dedicated pages; the presence of a route does not mean that workflow is implemented.

## Audit findings, ordered by risk

1. **Authentication and durable storage are not ready.** Client-side profile state can simulate sign-in; server auth can fall back to a guest context. Without Supabase configuration, uploaded files use process memory and can be lost on restart or deployment.
2. **Financial import requires database configuration.** The previous endpoint calculated an in-memory summary and marked files `Imported` without writing destination records. A new authenticated, transactional Supabase path now persists corporate statement actuals and displays them on the Corporate Finance page. It returns an explicit `401`/`503` until authentication, storage, and the new migration are configured; other import destinations remain unsupported.
3. **Guest file isolation needed a fix.** All guests previously shared one owner key. Guest sessions now receive separate HttpOnly cookies, and file access and export history are scoped to that session. This protects in-memory guest data from other browser sessions, but does not make it durable.
4. **Market data provenance is inconsistent.** `/api/markets` reads seed instruments and macro data and also calls Yahoo chart endpoints directly rather than using the provider gateway. A calculated volatility estimate and fallback chart paths are not verified market measurements. Provider licensing and redistribution rights are unverified.
5. **Several product APIs are demo or seed-backed.** Portfolio, budgets, forecasts, watchlists, reports, notifications, and billing are not yet proven to persist customer data end-to-end.
6. **Documentation and automated validation were stale or incomplete.** The database and API maps omitted current migrations/routes; only a small calculation assertion file was found, with no configured test runner.

## Prioritized implementation plan

### Phase 0 — Trust and isolation (in progress)
- [x] Give each guest browser session a separate, HttpOnly session cookie.
- [x] Scope file access and exports to the requesting user/session.
- [x] Stop reporting in-memory summaries as successful financial imports.
- [x] Label temporary session-memory storage accurately in the UI.
- [x] Reconcile the roadmap, database map, API map, and security findings with the code.
- [ ] Add regression tests to the project’s supported test runner.

### Phase 1 — Identity, database, and storage foundation
- Configure a real Supabase project and verify sign-up, sign-in, profile provisioning, organisation membership, and logout.
- Require verified server-side identity for persistent financial records; enforce ownership and organisation boundaries with RLS.
- Make uploads durable and private; fail clearly instead of silently falling back when configured storage fails.
- Review migrations against the actual Supabase schema and obtain approval before applying them. Do not use production customer data for initial tests.
- Make readiness checks distinguish an application process that is running from configured, usable services.

**Exit criteria:** Two authenticated test users cannot read or mutate each other’s records; uploads survive process restarts; service readiness accurately reports missing dependencies.

### Phase 2 — Corporate statement import (highest-value customer workflow)
- [x] Define durable, tenant-owned actuals with fixed-precision values, source-file lineage, RLS, and scale metadata.
- [x] Add an atomic import function, idempotent retries, complete-preview validation, and source-file deletion protection.
- [x] Connect saved income statement, balance sheet, and cash-flow actuals to the Corporate Finance page.
- [ ] Apply and verify the migration in a disposable Supabase project; test two authenticated tenants, rollback, and real readback.
- [ ] Connect imported actuals to forecast assumptions and implement balance-sheet validation.
- Cover the supplied three-statement PDF format without copying its template or values into the product.

**Exit criteria:** A reviewed sample import persists, survives restart, appears in the correct module, is isolated by tenant, and can be safely retried without duplicate records.

### Phase 3 — Persistent financial modules
- Replace demo-only portfolio, watchlist, budget, forecast, report, notification, and billing paths with authenticated data services.
- Define ownership, audit history, import lineage, and deletion/retention behavior for each workflow.
- Clearly mark demo data and keep it separate from customer records.

### Phase 4 — Market and external data integrity
- Select a provider only after verifying commercial licensing, attribution, rate limits, and redistribution rights.
- Route requests through provider adapters; expose source, observation time, delay, and unavailable states.
- Remove derived or fabricated values from fields presented as observed market data.
- Add caching, timeouts, rate limiting, and provider-failure tests.

### Phase 5 — Product coverage and usability
- Replace generic workbench pages with dedicated, tested workflows based on the product requirements.
- Make navigation, empty states, loading, errors, permissions, and mobile layouts consistent.
- Keep personal, corporate, and public-company financial data clearly separated.

### Phase 6 — Calculation, AI, and auditability
- Validate calculation inputs/units and add tests for edge cases and financial invariants.
- Keep model outputs reproducible and label estimates, assumptions, and limitations.
- Connect an AI provider only after credentials, privacy, retention, authorization, usage limits, and audit logging are configured.
- Keep deterministic calculations as the source of truth; do not present generated text as verified financial analysis.

### Phase 7 — Release readiness
- Add automated unit, API integration, accessibility, and end-to-end coverage to the standard project commands.
- Run migrations against a disposable test project, verify backups/restore, and complete security and performance checks.
- Verify the hosted deployment and production configuration before claiming production readiness.

## External blockers and safety boundaries

- Supabase is currently reported unconfigured. Database migrations have **not** been applied or verified.
- No production environment values or secrets were inspected. Configure secrets through the deployment’s secure settings.
- Market-data licensing is unknown. Do not rely on or redistribute data from an unverified provider in a commercial deployment.
- No production migration, deployment, or destructive data change is authorized by this roadmap.

## Current implementation changes

- Guest file isolation and export scoping are implemented and verified with two separate browser-cookie sessions.
- Cross-session file access is denied (`403`). Corporate statement imports are now gated on authenticated Supabase; local guest uploads remain preview-only.
- Corporate import schema, atomic RPC, API read/write paths, and Corporate Finance UI are implemented but cannot be live-verified because Supabase is unconfigured.
- TypeScript check and production build pass. ESLint passes with 34 warnings and no errors.
