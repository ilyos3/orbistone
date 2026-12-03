# ORBISTONE File Processing

## Current supported workflow

- Accepted extensions: CSV, XLSX, XLS, and PDF.
- Maximum upload size: 15 MiB. PDF text extraction supports up to 300 pages.
- CSV and spreadsheet content is parsed into preview sheets with detected type/period/currency, suggested field mappings, and validation warnings.
- PDF processing uses PDF.js text extraction. It groups recognizable three-statement sections and extracts line items and periods for review.
- Only PDFs with a usable text layer are supported. Scanned/image PDFs need OCR, which is not currently implemented.
- Preview values are not accounting-approved. Users must review extracted rows, periods, units, currency, and mapping before they are used.

## Storage and privacy

- When an authenticated Supabase session and storage are configured, uploaded file bytes and metadata can be stored in a private bucket and database table.
- When Supabase is unavailable or the user is a guest, the current fallback stores file metadata and bytes in process memory. That data is temporary and may disappear on restart or deployment.
- Guest memory data is isolated by a random HttpOnly browser-session cookie; this does not provide durable storage or account-level identity.
- `/api/health` currently reports Supabase unconfigured. Do not treat the current local upload path as production document storage.

## Corporate statement import

The Corporate Finance page can submit an authenticated, Supabase-backed statement after review:

- Supported destinations: income statement, balance sheet, and cash flow.
- Imports are blocked if the parsed preview is partial; the API does not silently import only the first 200 rows.
- Currency and source scale (units, thousands, millions, billions) are explicit.
- Values are stored with their original line item, period header, source row, source amount, scale, currency, and file/batch lineage.
- A database function writes the import batch and actuals transactionally. Retries for the same file and statement return the existing batch instead of duplicating rows.
- The Corporate Finance page reads persisted actuals through an authenticated RLS-protected endpoint.
- An imported source file cannot be deleted while financial actuals reference it.

This code requires the new Supabase migration and a verified authenticated session. Supabase is currently unconfigured locally, so the real database write/read path has not been exercised. Other destinations shown in the workspace are not yet supported.
