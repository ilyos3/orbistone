import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { attachGuestSessionCookie, getRequestActor } from "@/lib/server/requestActor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FileRecord } from "@/app/api/files/route";

const ImportRequestSchema = z.object({
  fileId: z.string().uuid(),
  sheetName: z.string().min(1).max(100),
  targetDestination: z.enum([
    "corporate_income_statement",
    "corporate_balance_sheet",
    "corporate_cash_flow",
  ]),
  currency: z.string().regex(/^[A-Za-z]{3}$/),
  scaleMultiplier: z.union([
    z.literal(1),
    z.literal(1000),
    z.literal(1000000),
    z.literal(1000000000),
  ]),
});

export interface ImportedBatchSummary {
  batchId: string;
  fileId: string;
  originalFilename: string;
  targetDestination: string;
  currency: string;
  fiscalPeriod: string;
  rowsImported: number;
  rowsSkipped: number;
  metrics: Record<string, number | string>;
  importedAt: string;
  alreadyImported?: boolean;
}

function getStores() {
  const g = globalThis as unknown as {
    __orbistoneFiles?: Map<string, FileRecord>;
    __orbistoneImports?: ImportedBatchSummary[];
  };
  if (!g.__orbistoneFiles) g.__orbistoneFiles = new Map();
  if (!g.__orbistoneImports) g.__orbistoneImports = [];
  return { files: g.__orbistoneFiles, imports: g.__orbistoneImports };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

interface ImportedSheet {
  name: string;
  headers: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
}

function isImportedSheet(value: unknown): value is ImportedSheet {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    Array.isArray(value.headers) &&
    value.headers.every((header) => typeof header === "string") &&
    Array.isArray(value.rows) &&
    value.rows.every(isRecord) &&
    typeof value.rowCount === "number" &&
    Number.isInteger(value.rowCount) &&
    value.rowCount >= 0
  );
}

function readSheets(preview: unknown): ImportedSheet[] {
  if (!isRecord(preview) || !Array.isArray(preview.sheets)) return [];
  return preview.sheets.filter(isImportedSheet);
}

function parseAmountAsDecimal(raw: unknown): string | null {
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  const original = String(raw).trim();
  if (!original || original === "-" || original === "—" || original.toLowerCase() === "n/a") {
    return null;
  }

  const isParentheticalNegative = /^\(.*\)$/.test(original);
  const cleaned = original
    .replace(/^\(|\)$/g, "")
    .replace(/\b(?:KRW|USD|EUR|GBP|JPY|CAD|AUD)\b/gi, "")
    .replace(/[$€£¥₩,\s]/g, "");
  const signless = cleaned.replace(/^[+-]/, "");
  const decimalPart = signless.split(".")[1] ?? "";
  if (!/^[+-]?\d+(?:\.\d{1,4})?$/.test(cleaned) || decimalPart.length > 4) return null;

  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric)) return null;
  if (isParentheticalNegative) return `-${signless}`;
  return cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
}

function isBlankFinancialValue(raw: unknown): boolean {
  if (raw === null || raw === undefined) return true;
  if (typeof raw !== "string") return false;
  const value = raw.trim().toLowerCase();
  return value === "" || value === "-" || value === "—" || value === "n/a";
}

export async function GET(request: NextRequest) {
  const auth = await getServerAuthContext();
  const actor = getRequestActor(request, auth);

  if (auth.authenticated && auth.userId) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase is not configured.", code: "SUPABASE_NOT_CONFIGURED" },
        { status: 503 }
      );
    }

    const { data, error } = await supabase
      .from("import_batches")
      .select("id, file_id, target_destination, currency, fiscal_period, rows_imported, rows_skipped, summary_json, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json(
        { error: `Could not load import history: ${error.message}` },
        { status: 500 }
      );
    }

    const imports: ImportedBatchSummary[] = (data ?? []).map((row) => {
      const summary = isRecord(row.summary_json) ? row.summary_json : {};
      return {
        batchId: String(row.id),
        fileId: String(row.file_id),
        originalFilename: String(summary.sourceFilename ?? "Uploaded file"),
        targetDestination: String(row.target_destination),
        currency: String(row.currency),
        fiscalPeriod: String(row.fiscal_period ?? ""),
        rowsImported: Number(row.rows_imported),
        rowsSkipped: Number(row.rows_skipped),
        metrics: {
          sheetName: String(summary.sheetName ?? ""),
          scaleMultiplier: String(summary.scaleMultiplier ?? "1"),
        },
        importedAt: String(row.created_at),
      };
    });

    return NextResponse.json(
      { ok: true, imports, dataOrigin: "UPLOADED_FILE" },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const { files, imports } = getStores();
  const ownedFileIds = new Set(
    Array.from(files.values())
      .filter((file) => file.ownerUserId === actor.actorKey)
      .map((file) => file.id)
  );

  return attachGuestSessionCookie(
    NextResponse.json(
      {
        ok: true,
        imports: imports.filter((batch) => ownedFileIds.has(batch.fileId)),
        dataOrigin: "SESSION_MEMORY",
      },
      { headers: { "Cache-Control": "private, no-store" } }
    ),
    actor
  );
}

export async function POST(request: NextRequest) {
  const auth = await getServerAuthContext();
  if (!auth.supabaseConfigured) {
    return NextResponse.json(
      {
        error: "Persistent corporate imports require configured Supabase authentication and storage.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      { error: "Sign in before saving corporate financial statements.", code: "AUTHENTICATION_REQUIRED" },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedBody = ImportRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Invalid statement import payload.", details: parsedBody.error.flatten() },
      { status: 400 }
    );
  }

  const { fileId, sheetName, targetDestination, currency, scaleMultiplier } = parsedBody.data;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured.", code: "SUPABASE_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const { data: file, error: fileError } = await supabase
    .from("uploaded_files")
    .select("id, owner_user_id, original_filename, processing_status, preview_json")
    .eq("id", fileId)
    .eq("owner_user_id", auth.userId)
    .maybeSingle();

  if (fileError) {
    return NextResponse.json(
      { error: `Could not retrieve the uploaded file: ${fileError.message}` },
      { status: 500 }
    );
  }
  if (!file) {
    return NextResponse.json({ error: "Uploaded file not found for this account." }, { status: 404 });
  }
  if (file.processing_status === "Failed") {
    return NextResponse.json({ error: "A file with failed parsing cannot be imported." }, { status: 422 });
  }

  const sheets = readSheets(file.preview_json);
  const sheet = sheets.find((item) => item.name === sheetName);
  if (!sheet || sheet.headers.length < 2 || sheet.rows.length === 0) {
    return NextResponse.json(
      { error: "The selected statement does not contain a line-item column and numeric values." },
      { status: 422 }
    );
  }
  if (sheet.rowCount > sheet.rows.length) {
    return NextResponse.json(
      { error: "Partial statement imports are disabled. The parsed preview does not contain every source row." },
      { status: 422 }
    );
  }

  const labelHeader = sheet.headers[0];
  const valueHeaders = sheet.headers.slice(1);
  const periodLabels = valueHeaders.map((header) => header.trim());
  if (
    periodLabels.some((label) => !label || label.length > 80) ||
    new Set(periodLabels).size !== periodLabels.length
  ) {
    return NextResponse.json(
      { error: "Statement period columns must have unique, non-empty headings no longer than 80 characters." },
      { status: 422 }
    );
  }

  const entries: {
    line_item: string;
    period_label: string;
    amount: string;
    source_row_number: number;
  }[] = [];
  let rowsSkipped = 0;

  for (let rowIndex = 0; rowIndex < sheet.rows.length; rowIndex += 1) {
    const row = sheet.rows[rowIndex];
    const lineItem = String(row[labelHeader] ?? "").trim();
    if (!lineItem || lineItem.length > 250) {
      rowsSkipped += 1;
      continue;
    }

    const entriesBeforeRow = entries.length;
    for (let columnIndex = 0; columnIndex < valueHeaders.length; columnIndex += 1) {
      const header = valueHeaders[columnIndex];
      const rawAmount = row[header];
      if (isBlankFinancialValue(rawAmount)) continue;
      const amount = parseAmountAsDecimal(rawAmount);
      const periodLabel = header.trim();
      if (amount === null) {
        return NextResponse.json(
          { error: `Invalid financial value at source row ${rowIndex + 1}, period "${periodLabel}".` },
          { status: 422 }
        );
      }

      entries.push({
        line_item: lineItem,
        period_label: periodLabel,
        amount,
        source_row_number: rowIndex + 1,
      });
    }
    if (entries.length === entriesBeforeRow) rowsSkipped += 1;
  }

  if (entries.length === 0) {
    return NextResponse.json(
      { error: "No valid statement values were found. Check the line-item and period columns." },
      { status: 422 }
    );
  }
  if (entries.length > 2000) {
    return NextResponse.json(
      { error: "This statement contains more than 2,000 values; split it into smaller imports." },
      { status: 422 }
    );
  }

  const { data: importResult, error: importError } = await supabase.rpc(
    "import_corporate_statement",
    {
      p_file_id: fileId,
      p_statement_type: targetDestination,
      p_sheet_name: sheetName,
      p_currency: currency.toUpperCase(),
      p_scale_multiplier: scaleMultiplier,
      p_rows_skipped: rowsSkipped,
      p_entries: entries,
    }
  );

  if (importError) {
    const status = importError.code === "22023" ? 422 : importError.code === "P0002" ? 404 : 500;
    return NextResponse.json(
      { error: `Could not save corporate statement: ${importError.message}` },
      { status }
    );
  }
  if (!isRecord(importResult) || typeof importResult.batch_id !== "string") {
    return NextResponse.json(
      { error: "The database returned an invalid import result." },
      { status: 502 }
    );
  }

  const rowsImported = Number(importResult.rows_imported);
  const alreadyImported = importResult.already_imported === true;
  const fiscalPeriod = Array.from(new Set(entries.map((entry) => entry.period_label))).join(", ");
  const batch: ImportedBatchSummary = {
    batchId: importResult.batch_id,
    fileId,
    originalFilename: file.original_filename,
    targetDestination,
    currency: currency.toUpperCase(),
    fiscalPeriod,
    rowsImported,
    rowsSkipped: Number(importResult.rows_skipped),
    metrics: {
      sheetName,
      scaleMultiplier: String(scaleMultiplier),
    },
    importedAt: new Date().toISOString(),
    alreadyImported,
  };

  return NextResponse.json({
    ok: true,
    batch,
    alreadyImported,
    message: alreadyImported
      ? "This statement was already imported; existing saved data was left unchanged."
      : `Saved ${rowsImported} statement values to Corporate Finance.`,
  });
}
