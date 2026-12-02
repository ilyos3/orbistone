# ORBISTONE Frontend-to-Backend Mapping

> Rule: Only existing backend routes, libraries, and database schemas are mapped below. Missing live persistence or external provider keys are documented explicitly rather than faked.

| Section / Page | Backend Endpoint / Service | Data Origin / State | Notes & Missing Backend Items |
| --- | --- | --- | --- |
| Dashboard Overview | `/api/markets`, `/api/budgets`, `/api/watchlist`, `/api/notifications`, `/api/reports` | `DELAYED` / `DEMO` | Needs 3-mode view (`My Overview`, `Investment`, `Corporate`) and strict auth-gated customer data |
| Markets (`/markets`, subviews) | `/api/markets`, `src/lib/providers/providerGateway.ts` | `DELAYED` / `DEMO` | Live feed depends on external market provider response; provenance & timestamp displayed |
| Research (`/research`, `/analysis`) | `/api/research`, `src/lib/finance/dcf.ts`, `wacc.ts`, `ratios.ts`, `calculationEngine.ts` | Seeded / `DELAYED` | Unseeded tickers omit synthetic market cap/employee figures; SEC/DART filing adapter pending |
| Portfolio (`/portfolio`) | `/api/portfolio`, `src/lib/finance/portfolio.ts`, `calculationEngine.ts` | `DEMO` / `SIMULATED` | Uses backend portfolio metrics; live Supabase CRUD persistence pending DB credentials |
| Corporate Finance (`/corporate-finance/*`) | `/api/budgets`, `/api/forecasts`, `budgetEngine.ts`, `forecastEngine.ts`, `calculationEngine.ts` | `DEMO` / `ESTIMATED` | Separates personal vs. corporate budgets; DB persistence pending Supabase migration |
| AI Studio (`/ai-studio`) | `/api/ai`, `src/lib/finance/*` | `ESTIMATED` / `UNAVAILABLE` | Deterministic calculation tools + citations + non-advisory disclaimer; external LLM & DB audit log pending |
| Reports (`/reports`) | `/api/reports` | `DEMO` | Create/list reports via API; persistent DB storage pending Supabase migration |
| Notifications & Billing | `/api/notifications`, `/api/billing` | `DEMO` | Read/update alerts and plan info; live Stripe/Supabase entitlement wiring pending |
| Administration (`/api/admin`) | `/api/admin`, `src/lib/server/authGuard.ts` | Server-protected (`401`/`403`/`503`) | Enforces `admin` role check; inaccessible to standard users/guests |
