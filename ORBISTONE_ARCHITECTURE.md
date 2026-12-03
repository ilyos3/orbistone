# ORBISTONE Architecture

## 1. Current Stack & Baseline State
- **Framework & Runtime**: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS.
- **UI & Visualization**: Lucide icons, Recharts, TradingView components, shared design-system primitives.
- **State & Auth Context**: `UserProfileContext`, `LanguageContext`, and Supabase SSR client helpers (`src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`).
- **Existing Calculation Modules**: `src/lib/finance/budgetEngine.ts`, `dcf.ts`, `forecastEngine.ts`, `portfolio.ts`, `ratios.ts`, `wacc.ts`.
- **Existing API Routes**: `/api/health`, `/api/markets`, `/api/portfolio`, `/api/research`, `/api/watchlist`, `/api/budgets`, `/api/forecasts`, `/api/ai`, `/api/reports`, `/api/notifications`, `/api/billing`, `/api/admin`, `/api/files`, `/api/imports`, and `/api/exports`. See `ORBISTONE_API_MAP.md` for current behavior and limitations.
- **Persistence Status**: Supabase is currently reported unconfigured. Some file workflows fall back to temporary process memory; several financial APIs remain demo-backed.
- **Route Coverage**: Pages without dedicated implementations can render the generic `SubpageWorkbench` catch-all. Navigation coverage is not equivalent to functional workflow coverage.
- **Existing Seed & Type Modules**: `src/types/*.ts` and `src/data/*.ts`.

## 2. Target 12-Section SaaS Architecture
1. **Dashboard**: Central customer overview with three switchable modes (**My Overview**, **Investment**, **Corporate**) scoped to authenticated user data/services, plus **Market Snapshot**, **Watchlists**, **My Activity**, **Notifications**, and **Personal Budget** (kept distinct from corporate budgeting).
2. **Markets**: **Market Overview**, **Global Markets** (US, UK, Europe, South Korea, Japan, China, and other supported markets), **Stock Screener**, **Stock Heatmap**, **Market Movers**, **Watchlists** (shared watchlist service with Dashboard), **Charts & Technical Analysis**, **Economic Calendar**, and **Market News**.
3. **Research**: **Research Overview**, **Company Research** (single canonical company profile), **Fundamental Analysis**, **Financial Statements**, **Earnings Analysis**, **DCF Valuation**, **Comparable Company Analysis**, **Industry Analysis**, **Competitor Analysis**, **Research Reports**, and **AI Research Assistant**.
4. **Portfolio**: **Portfolio Overview**, **My Portfolios**, **Holdings**, **Transactions**, **Asset Allocation**, **Performance Analysis** (TWR/MWR, avoiding naive sum of percentages), **Risk Analysis**, **Portfolio Comparison**, **Scenario Simulator**, and **Dividends**.
5. **Corporate Finance**: **Corporate Finance Overview**, **Company Financial Data** (validated CSV/Excel/PDF import), **Financial Statements** (isolated from public research data), **Financial Health**, **Budget Builder**, **Revenue Forecasting**, **Expense Forecasting**, **Cash Flow Planning**, **Scenario Planning**, **Variance Analysis**, **Profitability Analysis**, **KPI Management**, **Three-Statement Modelling** (balanced statements), and **Financial Reports**.
6. **AI Studio**: Centralized orchestration layer across **AI Workspace**, **AI Financial Analyst**, **AI Investment Researcher**, **AI Valuation Analyst**, **AI Portfolio Analyst**, **AI FP&A Analyst**, **AI Report Generator**, **Automation Centre**, and **AI Usage Management**, enforcing permissions, source citations, uncertainty disclosure, audit trails, and usage limits.
7. **Insights & Intelligence**: **Daily Market Insights**, **Company Insights**, **Investment Themes**, **Industry Trends**, **Economic Insights**, and **Saved Insights** with sources and timestamps.
8. **Academy**: **Financial Modelling**, **Fundamental Analysis**, **Valuation**, **Portfolio Management**, **Corporate Finance**, and **Tutorials** with progress tracking.
9. **My Workspace**: **My Profile**, **My Companies**, **Uploaded Documents**, **Saved Models**, **Saved Research**, **AI Conversations**, and **Connected Accounts**.
10. **Subscription & Billing**: **Plans & Pricing**, **Current Subscription**, **Payment Methods**, **Billing History**, and **Usage & Limits**.
11. **Settings & Security**: **Account Settings**, **Security**, **Privacy**, **Notifications**, **Preferences**, and **Connected Integrations**.
12. **Administration (Admin-Only)**: **Admin Dashboard**, **User Management**, **Company Management**, **Data Provider Management**, **AI Management**, **Subscription Management**, **Support Management**, **Audit Logs**, and **System Health**.

## 3. Core Architectural Principles
- **Single Source of Truth**: Centralize navigation config, financial calculations, provider adapters, and AI tool orchestration.
- **Data Provenance & Transparency**: Explicitly separate and label `LIVE`, `DELAYED`, `DEMO`, `SIMULATED`, `ESTIMATED`, and `UNAVAILABLE` data; never fabricate figures or mix unrelated totals.
- **Security & Isolation**: Keep secrets server-side only, enforce authentication and organization/user-level authorization, and store financial precision using fixed-precision numeric types once persistent tables are provisioned.
