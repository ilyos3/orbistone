# ORBISTONE Database Map

## Current state

Four SQL migrations are present in `supabase/migrations/`:

1. `20261202000000_orbistone_core_schema.sql` — identity, organisations, billing, public companies/market data, portfolios, watchlists, budgets, forecasts, valuation models, AI conversations, notifications, and audit-log schema.
2. `20261202010000_orbistone_rls_and_extensions.sql` — reports/system events, Row-Level Security, and policies for the tables listed in that migration.
3. `20261203000000_orbistone_file_management_and_imports.sql` — uploaded file metadata, import batch metadata, RLS, and a private Supabase Storage bucket.
4. `20261203020000_corporate_statement_imports.sql` — auth-profile provisioning, tenant-scoped corporate actuals, import RLS, source-retention constraints, and an atomic corporate statement import function.

The local `/api/health` response reports `supabaseConfigured: false`. Migration application status is unknown; the presence of SQL files is not evidence that a database has been migrated. Do not apply these migrations to a production project without review and explicit approval.

## Important implementation gaps

- The new migration defines customer-owned `corporate_actuals`; it has not been applied or tested against a Supabase project.
- Authenticated three-statement imports now have a database RPC path that writes the batch and actuals in one transaction, preserves source amounts/scale, prevents duplicate re-imports, and marks the file imported only on commit. This path remains unavailable until Supabase is configured and the migration is reviewed/applied.
- Other destinations (budgets, portfolio transactions, forecasts) are still not implemented.
- File uploads use Supabase Storage and metadata only when a configured authenticated Supabase session is available. Otherwise, they use process memory and are temporary.
- The new migration adds an auth-user profile provisioning trigger and safe backfill for auth users. It has not been applied or tested against a Supabase project.
- The database map previously described multiple target tables as if they were all available. Some remain target architecture rather than implemented storage.

## Precision and tenant-isolation rules

Use fixed-precision PostgreSQL types for financial data:

- Quantities and share counts: `NUMERIC(20, 8)`
- Prices and FX rates: `NUMERIC(20, 6)`
- Monetary amounts: `NUMERIC(20, 4)`
- Ratios, percentages, weights, and rates: `NUMERIC(12, 6)`

Every customer-owned record must have a clear `user_id` and/or `organisation_id`, matching indexes and RLS policies. Public-company data must remain distinct from private customer actuals. Preserve source-file lineage and import status in any future destination schema.

## Logical target domains

Identity and organisations; subscriptions and usage; public companies and filings; market reference data; research and valuation; portfolios; corporate FP&A; AI conversations and usage; workspace files; reports; notifications; and audit logs. The presence of a target domain here does not imply that its tables, policies, or application workflows are complete.
