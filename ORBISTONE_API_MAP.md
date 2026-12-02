# ORBISTONE Frontend-Backend & API Map

| Route / Endpoint | Purpose | Auth & Scope | Data / Provenance |
| --- | --- | --- | --- |
| `/api/health` | Service & provider readiness check | Public health probe | System status (`ok`) |
| `/api/markets` | Market quotes, movers, indices, screener | Public read (`force-dynamic`) | `DELAYED` / `DEMO` via `providerGateway` |
| `/api/research` | Company research profiles & market lookup | Public read (`force-dynamic`) | Seeded profiles or unestimated quote fallback |
| `/api/portfolio` | Portfolio positions, cash, summary & risk metrics | Session/org-aware (`authGuard`) | `DEMO` / `SIMULATED` until Supabase wired |
| `/api/watchlist` | Watchlist read, add, remove | Session/user-aware (`authGuard`) | `DEMO` seed until Supabase wired |
| `/api/budgets` | Personal & corporate budget totals & variances | Session/org-aware (`authGuard`) | Deterministic `budgetEngine` + `DEMO` |
| `/api/forecasts` | Forecast scenarios & balance sheet check | Session/org-aware (`authGuard`) | Deterministic `ESTIMATED` calculations |
| `/api/ai` | Centralized AI orchestration & metric tools | Validated payload + citations | Deterministic tools + non-advisory disclaimer |
| `/api/reports` | Saved research/FP&A/portfolio reports | Session/user-aware (`authGuard`) | `DEMO` placeholder until Supabase wired |
| `/api/notifications` | User alerts & read-state updates | Session/user-aware (`authGuard`) | `DEMO` placeholder until Supabase wired |
| `/api/billing` | Subscription plan & usage summary | Session/org-aware (`authGuard`) | `DEMO` plan state until billing/DB wired |
| `/api/admin` | Admin diagnostics & provider status | Strict `admin` role required (`401`/`403`) | Server-side provider & auth check |
