-- ORBISTONE File Management, Private Storage & Data Import Pipeline

CREATE TABLE IF NOT EXISTS uploaded_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  original_filename TEXT NOT NULL,
  storage_bucket TEXT NOT NULL DEFAULT 'orbistone-private-files',
  storage_path TEXT NOT NULL,
  file_type TEXT NOT NULL, -- 'csv' | 'xlsx' | 'xls' | 'pdf'
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0),
  sha256_checksum TEXT NOT NULL,
  processing_status TEXT NOT NULL DEFAULT 'Uploaded', -- 'Uploaded' | 'Processing' | 'Awaiting Review' | 'Ready to Import' | 'Imported' | 'Failed'
  detected_data_type TEXT, -- 'corporate_financials' | 'personal_budget' | 'corporate_budget' | 'portfolio_transactions' | 'forecast_assumptions' | 'unknown'
  detected_currency TEXT,
  detected_period TEXT,
  sheet_names_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  preview_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  validation_warnings_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_message TEXT,
  version_number INTEGER NOT NULL DEFAULT 1,
  replaces_file_id UUID REFERENCES uploaded_files(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_id UUID NOT NULL REFERENCES uploaded_files(id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  organisation_id UUID REFERENCES organisations(id) ON DELETE CASCADE,
  target_destination TEXT NOT NULL, -- 'corporate_income_statement' | 'corporate_balance_sheet' | 'corporate_cash_flow' | 'personal_budget' | 'corporate_budget' | 'portfolio_transactions' | 'forecast_assumptions'
  column_mapping_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  currency TEXT NOT NULL DEFAULT 'USD',
  fiscal_period TEXT,
  rows_imported INTEGER NOT NULL DEFAULT 0,
  rows_skipped INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'completed' | 'failed'
  summary_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uploaded_files_owner ON uploaded_files(owner_user_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_org ON uploaded_files(organisation_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_import_batches_file ON import_batches(file_id, created_at DESC);

ALTER TABLE uploaded_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE import_batches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS uploaded_files_owner_all ON uploaded_files;
CREATE POLICY uploaded_files_owner_all ON uploaded_files
  FOR ALL USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

DROP POLICY IF EXISTS import_batches_owner_all ON import_batches;
CREATE POLICY import_batches_owner_all ON import_batches
  FOR ALL USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

-- Private storage bucket (never public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'orbistone-private-files',
  'orbistone-private-files',
  false,
  15728640,
  ARRAY[
    'text/csv',
    'application/csv',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 15728640;

DROP POLICY IF EXISTS private_files_select_own ON storage.objects;
CREATE POLICY private_files_select_own ON storage.objects
  FOR SELECT USING (
    bucket_id = 'orbistone-private-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS private_files_insert_own ON storage.objects;
CREATE POLICY private_files_insert_own ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'orbistone-private-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS private_files_delete_own ON storage.objects;
CREATE POLICY private_files_delete_own ON storage.objects
  FOR DELETE USING (
    bucket_id = 'orbistone-private-files'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
