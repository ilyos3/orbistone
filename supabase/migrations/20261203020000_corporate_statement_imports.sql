-- Durable customer-owned corporate actuals and safe three-statement imports.

CREATE OR REPLACE FUNCTION public.provision_orbistone_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email TEXT;
  v_full_name TEXT;
BEGIN
  v_email := COALESCE(
    NULLIF(NEW.email, ''),
    'user-' || NEW.id::TEXT || '@users.invalid'
  );
  v_full_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    'User'
  );

  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, v_email, v_full_name)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.provision_orbistone_profile() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created_provision_orbistone_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_provision_orbistone_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.provision_orbistone_profile();

INSERT INTO public.profiles (id, email, full_name)
SELECT
  u.id,
  COALESCE(NULLIF(u.email, ''), 'user-' || u.id::TEXT || '@users.invalid'),
  COALESCE(
    NULLIF(u.raw_user_meta_data ->> 'full_name', ''),
    NULLIF(split_part(COALESCE(u.email, ''), '@', 1), ''),
    'User'
  )
FROM auth.users AS u
ON CONFLICT DO NOTHING;

ALTER TABLE public.import_batches
  DROP CONSTRAINT IF EXISTS import_batches_file_id_fkey;
ALTER TABLE public.import_batches
  ADD CONSTRAINT import_batches_file_id_fkey
  FOREIGN KEY (file_id) REFERENCES public.uploaded_files(id) ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS public.corporate_actuals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  organisation_id UUID REFERENCES public.organisations(id) ON DELETE CASCADE,
  import_batch_id UUID NOT NULL REFERENCES public.import_batches(id) ON DELETE RESTRICT,
  file_id UUID NOT NULL REFERENCES public.uploaded_files(id) ON DELETE RESTRICT,
  statement_type TEXT NOT NULL CHECK (
    statement_type IN (
      'corporate_income_statement',
      'corporate_balance_sheet',
      'corporate_cash_flow'
    )
  ),
  period_label TEXT NOT NULL,
  line_item TEXT NOT NULL,
  source_amount NUMERIC(20, 4) NOT NULL,
  scale_multiplier NUMERIC(10, 0) NOT NULL CHECK (scale_multiplier IN (1, 1000, 1000000, 1000000000)),
  amount NUMERIC(20, 4) NOT NULL,
  currency TEXT NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  source_row_number INTEGER NOT NULL CHECK (source_row_number > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (import_batch_id, source_row_number, period_label)
);

CREATE INDEX IF NOT EXISTS idx_corporate_actuals_owner_period
  ON public.corporate_actuals(owner_user_id, period_label, statement_type);
CREATE INDEX IF NOT EXISTS idx_corporate_actuals_org_period
  ON public.corporate_actuals(organisation_id, period_label, statement_type);
CREATE INDEX IF NOT EXISTS idx_corporate_actuals_file
  ON public.corporate_actuals(file_id, created_at DESC);

ALTER TABLE public.corporate_actuals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS corporate_actuals_select_scope ON public.corporate_actuals;
CREATE POLICY corporate_actuals_select_scope ON public.corporate_actuals
  FOR SELECT USING (
    owner_user_id = auth.uid()
    OR (
      organisation_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.organisation_members m
        WHERE m.organisation_id = corporate_actuals.organisation_id
          AND m.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS corporate_actuals_insert_owner ON public.corporate_actuals;
CREATE POLICY corporate_actuals_insert_owner ON public.corporate_actuals
  FOR INSERT WITH CHECK (
    owner_user_id = auth.uid()
    AND (
      organisation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.organisation_members m
        WHERE m.organisation_id = corporate_actuals.organisation_id
          AND m.user_id = auth.uid()
      )
    )
  );

GRANT SELECT, INSERT ON public.corporate_actuals TO authenticated;
GRANT SELECT, INSERT ON public.import_batches TO authenticated;
GRANT UPDATE ON public.uploaded_files TO authenticated;

DROP POLICY IF EXISTS import_batches_owner_all ON public.import_batches;
DROP POLICY IF EXISTS import_batches_select_scope ON public.import_batches;
CREATE POLICY import_batches_select_scope ON public.import_batches
  FOR SELECT USING (
    owner_user_id = auth.uid()
    OR (
      organisation_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.organisation_members m
        WHERE m.organisation_id = import_batches.organisation_id
          AND m.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS import_batches_insert_owner ON public.import_batches;
CREATE POLICY import_batches_insert_owner ON public.import_batches
  FOR INSERT WITH CHECK (
    owner_user_id = auth.uid()
    AND (
      organisation_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM public.organisation_members m
        WHERE m.organisation_id = import_batches.organisation_id
          AND m.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS import_batches_delete_owner ON public.import_batches;
CREATE POLICY import_batches_delete_owner ON public.import_batches
  FOR DELETE USING (owner_user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.import_corporate_statement(
  p_file_id UUID,
  p_statement_type TEXT,
  p_sheet_name TEXT,
  p_currency TEXT,
  p_scale_multiplier NUMERIC,
  p_rows_skipped INTEGER,
  p_entries JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_file public.uploaded_files%ROWTYPE;
  v_existing public.import_batches%ROWTYPE;
  v_batch_id UUID;
  v_entry JSONB;
  v_amount_text TEXT;
  v_entry_count INTEGER;
  v_index INTEGER := 0;
  v_period_summary TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '28000';
  END IF;

  IF p_statement_type IS NULL OR p_statement_type NOT IN (
    'corporate_income_statement',
    'corporate_balance_sheet',
    'corporate_cash_flow'
  ) THEN
    RAISE EXCEPTION 'Unsupported corporate statement type.' USING ERRCODE = '22023';
  END IF;

  IF p_currency IS NULL OR p_currency !~ '^[A-Z]{3}$' THEN
    RAISE EXCEPTION 'Currency must be an uppercase three-letter code.' USING ERRCODE = '22023';
  END IF;

  IF p_scale_multiplier IS NULL OR p_scale_multiplier NOT IN (1, 1000, 1000000, 1000000000) THEN
    RAISE EXCEPTION 'Unsupported source scale.' USING ERRCODE = '22023';
  END IF;

  IF p_sheet_name IS NULL
    OR length(btrim(p_sheet_name)) NOT BETWEEN 1 AND 100
    OR p_rows_skipped IS NULL
    OR p_rows_skipped < 0
    OR p_entries IS NULL
    OR jsonb_typeof(p_entries) <> 'array'
  THEN
    RAISE EXCEPTION 'Invalid statement row payload.' USING ERRCODE = '22023';
  END IF;

  v_entry_count := jsonb_array_length(p_entries);
  IF v_entry_count = 0 OR v_entry_count > 2000 THEN
    RAISE EXCEPTION 'Statement must contain between 1 and 2000 numeric values.' USING ERRCODE = '22023';
  END IF;

  SELECT *
  INTO v_file
  FROM public.uploaded_files f
  WHERE f.id = p_file_id
    AND f.owner_user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Uploaded file not found for this user.' USING ERRCODE = 'P0002';
  END IF;

  SELECT *
  INTO v_existing
  FROM public.import_batches b
  WHERE b.file_id = p_file_id
    AND b.owner_user_id = v_user_id
    AND b.target_destination = p_statement_type
    AND b.status = 'completed'
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'batch_id', v_existing.id,
      'rows_imported', v_existing.rows_imported,
      'rows_skipped', v_existing.rows_skipped,
      'already_imported', TRUE
    );
  END IF;

  FOR v_entry IN SELECT value FROM jsonb_array_elements(p_entries)
  LOOP
    v_index := v_index + 1;
    v_amount_text := v_entry ->> 'amount';

    IF jsonb_typeof(v_entry) <> 'object'
      OR length(btrim(coalesce(v_entry ->> 'line_item', ''))) NOT BETWEEN 1 AND 250
      OR length(btrim(coalesce(v_entry ->> 'period_label', ''))) NOT BETWEEN 1 AND 80
      OR coalesce(v_entry ->> 'source_row_number', '') !~ '^[1-9][0-9]*$'
      OR coalesce(v_amount_text, '') !~ '^-?[0-9]+(\.[0-9]{1,4})?$'
    THEN
      RAISE EXCEPTION 'Invalid numeric statement value at entry %.', v_index
        USING ERRCODE = '22023';
    END IF;
  END LOOP;

  SELECT string_agg(DISTINCT value ->> 'period_label', ', ' ORDER BY value ->> 'period_label')
  INTO v_period_summary
  FROM jsonb_array_elements(p_entries);

  INSERT INTO public.import_batches (
    file_id,
    owner_user_id,
    organisation_id,
    target_destination,
    column_mapping_json,
    currency,
    fiscal_period,
    rows_imported,
    rows_skipped,
    status,
    summary_json
  )
  VALUES (
    p_file_id,
    v_user_id,
    v_file.organisation_id,
    p_statement_type,
    jsonb_build_object('sheetName', p_sheet_name),
    p_currency,
    v_period_summary,
    v_entry_count,
    p_rows_skipped,
    'completed',
    jsonb_build_object(
      'sourceFilename', v_file.original_filename,
      'sheetName', p_sheet_name,
      'scaleMultiplier', p_scale_multiplier
    )
  )
  RETURNING id INTO v_batch_id;

  INSERT INTO public.corporate_actuals (
    owner_user_id,
    organisation_id,
    import_batch_id,
    file_id,
    statement_type,
    period_label,
    line_item,
    source_amount,
    scale_multiplier,
    amount,
    currency,
    source_row_number
  )
  SELECT
    v_user_id,
    v_file.organisation_id,
    v_batch_id,
    p_file_id,
    p_statement_type,
    entry.value ->> 'period_label',
    btrim(entry.value ->> 'line_item'),
    (entry.value ->> 'amount')::NUMERIC(20, 4),
    p_scale_multiplier,
    ((entry.value ->> 'amount')::NUMERIC * p_scale_multiplier)::NUMERIC(20, 4),
    p_currency,
    (entry.value ->> 'source_row_number')::INTEGER
  FROM jsonb_array_elements(p_entries) AS entry(value);

  UPDATE public.uploaded_files
  SET processing_status = 'Imported',
      detected_currency = p_currency,
      updated_at = NOW()
  WHERE id = p_file_id
    AND owner_user_id = v_user_id;

  RETURN jsonb_build_object(
    'batch_id', v_batch_id,
    'rows_imported', v_entry_count,
    'rows_skipped', p_rows_skipped,
    'already_imported', FALSE
  );
END;
$$;

REVOKE ALL ON FUNCTION public.import_corporate_statement(
  UUID,
  TEXT,
  TEXT,
  TEXT,
  NUMERIC,
  INTEGER,
  JSONB
) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.import_corporate_statement(
  UUID,
  TEXT,
  TEXT,
  TEXT,
  NUMERIC,
  INTEGER,
  JSONB
) TO authenticated;
