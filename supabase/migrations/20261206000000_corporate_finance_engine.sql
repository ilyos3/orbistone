-- Additive schema for ORBISTONE unified Corporate Finance data engine

CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  organisation_id UUID NULL REFERENCES public.organisations(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  industry TEXT NOT NULL DEFAULT 'General',
  default_currency TEXT NOT NULL DEFAULT 'USD' CHECK (default_currency ~ '^[A-Z]{3}$'),
  default_unit_scale TEXT NOT NULL DEFAULT 'units',
  fiscal_year_end_month SMALLINT NOT NULL DEFAULT 12 CHECK (fiscal_year_end_month BETWEEN 1 AND 12),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_companies_owner ON public.companies(owner_user_id, created_at DESC);

ALTER TABLE IF EXISTS public.corporate_actuals
  ADD COLUMN IF NOT EXISTS company_id UUID NULL REFERENCES public.companies(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS account_category TEXT NULL,
  ADD COLUMN IF NOT EXISTS unit_scale TEXT NOT NULL DEFAULT 'units',
  ADD COLUMN IF NOT EXISTS source_sheet TEXT NULL,
  ADD COLUMN IF NOT EXISTS source_column TEXT NULL,
  ADD COLUMN IF NOT EXISTS lineage_json JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_corporate_actuals_company_period
  ON public.corporate_actuals(company_id, period_label, statement_type);

CREATE TABLE IF NOT EXISTS public.account_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  source_account_name TEXT NOT NULL,
  normalized_account_name TEXT NOT NULL,
  statement_type TEXT NOT NULL CHECK (statement_type IN ('IS', 'BS', 'CF')),
  account_category TEXT NOT NULL,
  sign_multiplier NUMERIC(8, 4) NOT NULL DEFAULT 1,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (owner_user_id, company_id, source_account_name)
);

CREATE TABLE IF NOT EXISTS public.corporate_budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Pending Review', 'Approved')),
  period_granularity TEXT NOT NULL DEFAULT 'monthly' CHECK (period_granularity IN ('monthly', 'quarterly', 'annual')),
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency ~ '^[A-Z]{3}$'),
  unit_scale TEXT NOT NULL DEFAULT 'units',
  assumptions_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  lines_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.corporate_forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency ~ '^[A-Z]{3}$'),
  frequency TEXT NOT NULL DEFAULT 'Annual',
  model_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  versions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.calculation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  engine_name TEXT NOT NULL,
  formula_version TEXT NOT NULL DEFAULT '1.0.0',
  input_snapshot_hash TEXT NOT NULL,
  assumptions_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  results_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  validation_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.financial_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID NULL REFERENCES public.companies(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.corporate_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.corporate_forecasts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calculation_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS companies_owner_all ON public.companies;
CREATE POLICY companies_owner_all ON public.companies
  FOR ALL USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS account_mappings_owner_all ON public.account_mappings;
CREATE POLICY account_mappings_owner_all ON public.account_mappings
  FOR ALL USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS corporate_budgets_owner_all ON public.corporate_budgets;
CREATE POLICY corporate_budgets_owner_all ON public.corporate_budgets
  FOR ALL USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS corporate_forecasts_owner_all ON public.corporate_forecasts;
CREATE POLICY corporate_forecasts_owner_all ON public.corporate_forecasts
  FOR ALL USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS calculation_runs_owner_all ON public.calculation_runs;
CREATE POLICY calculation_runs_owner_all ON public.calculation_runs
  FOR ALL USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS financial_audit_log_owner_all ON public.financial_audit_log;
CREATE POLICY financial_audit_log_owner_all ON public.financial_audit_log
  FOR ALL USING (auth.uid() = owner_user_id) WITH CHECK (auth.uid() = owner_user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.account_mappings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_budgets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_forecasts TO authenticated;
GRANT SELECT, INSERT ON public.calculation_runs TO authenticated;
GRANT SELECT, INSERT ON public.financial_audit_log TO authenticated;
