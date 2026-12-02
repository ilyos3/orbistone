# ORBISTONE Security & Tenant Isolation Audit

## 1. Current Findings
1. **Supabase Auth Not Yet Wired to Backend Routes**: `src/lib/supabase/server.ts` and `src/lib/supabase/client.ts` return `null` when env vars are missing, and `UserProfileContext` currently supports local/guest session state rather than verified server-side session checks on user data routes.
2. **Environment Configuration**: `.env.example` lists required keys (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MARKET_DATA_API_KEY`, `MARKET_DATA_PROVIDER`, `FRED_API_KEY`); `.env.local` has no populated keys yet. Secrets must stay strictly server-side (`SUPABASE_SERVICE_ROLE_KEY`, provider API keys).
3. **Demo vs. Live Data Labeling**: Some API/UI paths fall back to demo/seed data when external feeds are unconfigured or unreachable; provenance (`LIVE_API`, `DELAYED`, `DEMO`, `SIMULATED`, `ESTIMATED`, `UNAVAILABLE`) and timestamps must remain explicit so demo data is never misread as live data.
4. **Role & Admin Boundaries**: Admin-only routes (`/admin/*`) and organisation-scoped corporate finance/portfolio endpoints require explicit server-side authentication, role checks, and organisation membership verification before production deployment.

## 2. Required Controls for Stage 2 & Beyond
- Enforce server-side session and `organisation_id` / `user_id` checks on all private reads/writes and enable PostgreSQL RLS once Supabase is connected.
- Validate all API request payloads with `zod` and reject malformed or out-of-range inputs cleanly.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and external API keys exclusively in server-side environment variables (never `NEXT_PUBLIC_*`).
- Record sensitive mutations and AI tool calls in `audit_logs` and `ai_tool_calls`.
- Display clear non-advisory disclaimers alongside market data, valuation models, forecasts, and AI outputs.
