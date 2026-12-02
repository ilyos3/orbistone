# ORBISTONE Database Map

## 1. Current State
- No committed SQL migrations or ORM schema files exist yet in the repository.
- Supabase client helpers exist in `src/lib/supabase/client.ts` and `src/lib/supabase/server.ts` and remain inactive until `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured in `.env.local` / Vercel.
- Client-side persistence currently uses browser storage keys (such as `orbistone_user_profile_v2` and `orbistone_watchlist_v1`) alongside server-side seed/API responses.

## 2. Target Relational Schema & Precision Rules
All monetary, balance, quantity, price, and financial statement amounts in SQL migrations use fixed-precision `NUMERIC` types rather than floating-point types:
- Quantities / share counts / units: `NUMERIC(20, 8)`
- Prices / FX rates / unit amounts: `NUMERIC(20, 6)`
- Monetary totals / balances / statement lines: `NUMERIC(20, 4)`
- Ratios / percentages / weights / rates: `NUMERIC(12, 6)`

### Logical Domain Groups
1. **Identity & Organisation**: `profiles`, `organisations`, `organisation_members`, `user_preferences`.
2. **Subscriptions & Billing**: `plans`, `subscriptions`, `usage_records`, `invoices`.
3. **Companies & Public Filings**: `companies`, `company_financial_periods`, `company_financial_statements`, `company_ratios`, `company_filings`.
4. **Markets & Reference Data**: `securities`, `market_prices`, `historical_prices`, `exchange_rates`, `economic_events`, `market_news`, `data_provider_sources`.
5. **Research & Valuation**: `research_projects`, `saved_companies`, `valuation_models`, `valuation_results`, `research_reports`.
6. **Portfolio**: `portfolios`, `portfolio_holdings`, `portfolio_transactions`, `portfolio_cash_balances`, `portfolio_dividends`, `portfolio_snapshots`.
7. **Corporate Finance (FP&A)**: `corporate_financial_periods`, `corporate_actuals`, `budgets`, `budget_lines`, `forecasts`, `scenarios`, `variance_analysis`, `corporate_kpis`.
8. **AI Studio**: `ai_conversations`, `ai_messages`, `ai_tool_calls`, `ai_usage`, `ai_reports`.
9. **Workspace, Notifications & Audit**: `uploaded_documents`, `saved_insights`, `notifications`, `user_activity`, `audit_logs`.

## 3. Data Isolation & Provenance Controls
- Every customer-owned record links to `user_id` and/or `organisation_id` with indexes and Row-Level Security (RLS) policies.
- Demo records are explicitly flagged (`is_demo BOOLEAN NOT NULL DEFAULT FALSE` / `data_origin`) so demo datasets are never mixed into real customer accounts or presented as live market/filing data.
