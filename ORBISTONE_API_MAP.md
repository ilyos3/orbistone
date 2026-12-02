# ORBISTONE Frontend-Backend & API Map

| Frontend page | Backend service / route | Database / provider | Current Status |
| --- | --- | --- | --- |
| Dashboard Overview | Dashboard & `/api/markets` | Customer state + market quotes (`DELAYED` / `DEMO`) | Dual-mode & 3-mode architecture planned; needs full Supabase persistence |
| Markets | `/api/markets` + `providerGateway.ts` | Market quotes & `providerGateway` TTL cache | Baseline route active; full provider adapters & subpages expanding |
| Company Research | `/api/research` | Research profiles + `SEED_COMPANY_RESEARCH` | Synthetic unseeded cap/employee estimates removed; filing integration pending |
| Financial Statements | Statement / Research service | Company statements (`DEMO` / filing sources) | Needs explicit period/currency/restatement provenance across all views |
| DCF Valuation | `dcf.ts` + `wacc.ts` + `calculationEngine.ts` | Valuation inputs & statements | Pure calculation functions implemented & unit-tested; DB persistence pending |
| Portfolio | `/api/portfolio` + `portfolio.ts` + `calculationEngine.ts` | Positions, transactions & `DEMO_POSITIONS` | Baseline API & calculations active; TWR/MWR/risk wiring & DB storage pending |
| Corporate Finance | `budgetEngine.ts` + `forecastEngine.ts` + `calculationEngine.ts` | Budgets, forecasts & 3-statement inputs | Pure engines implemented; DB persistence & import validation pending |
| AI Studio | `/api/ai` + `src/lib/finance/*` | Validated inputs & deterministic tools | Orchestration endpoint `/api/ai` added; LLM provider & DB audit persistence pending |
| Reports | Report service (planned) | Saved reports & workspace storage | Pending persistent database tables & export service |
| Billing | Subscription service (planned) | Plans, subscriptions & usage records | Schema drafted in SQL migration; billing/entitlement enforcement pending |
