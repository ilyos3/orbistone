# ORBISTONE Product Requirements

## Product goal

Provide a trustworthy finance workspace that keeps personal investing, corporate FP&A, and public-company research distinct while sharing secure identity, calculations, source lineage, and navigation.

## Core workflows

- **Dashboard:** personal, investment, and corporate overviews with links to real underlying records.
- **Markets and research:** searchable market data and company analysis with source, as-of time, delay, and demo/unavailable states.
- **Portfolio:** portfolios, holdings, transactions, performance, risk, and dividends backed by user-owned records.
- **Corporate finance:** upload and review statements; maintain actuals, budgets, forecasts, scenarios, variance analysis, KPIs, and balanced three-statement models.
- **AI Studio:** permission-aware assistance grounded in user-authorized data, deterministic calculations, visible citations, uncertainty, and usage controls.
- **Workspace:** private files, models, reports, integrations, and activity with user-controlled lifecycle.
- **Billing and administration:** real subscription state, scoped admin controls, and auditable actions.

## Cross-cutting requirements

1. **Truthful data:** distinguish observed, delayed, demo, simulated, estimated, and unavailable values. Do not invent values or imply a workflow succeeded if its destination was not written.
2. **Security:** authenticate private actions server-side; enforce user and organisation ownership; use RLS; keep uploaded financial records private.
3. **Durability:** customer data must persist across process restarts and deployments. Temporary guest memory must be clearly identified and must not be used as customer storage.
4. **Financial correctness:** preserve currency, period, units, sign conventions, source, and precision; show assumptions and validation warnings.
5. **Recoverability:** sensitive writes must be auditable, retry-safe, and protected by reviewed backup and rollback procedures.
6. **Usability:** provide explicit loading, empty, validation, success, and error states; support keyboard navigation and narrow screens.

## Acceptance rule

A route or visible control is not accepted as a completed feature until its intended workflow is backed by the correct authorization, persistent data source, validation, error behavior, and focused automated tests. Demo behavior must be identified as demo.

Current product gaps and phased exit criteria are tracked in `ORBISTONE_IMPLEMENTATION_ROADMAP.md`.
