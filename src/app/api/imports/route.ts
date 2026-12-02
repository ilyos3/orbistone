import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { parseFinancialNumber } from "@/lib/server/fileProcessor";
import type { FileRecord } from "@/app/api/files/route";

const ImportRequestSchema = z.object({
  fileId: z.string().min(1),
  sheetName: z.string().optional(),
  targetDestination: z.enum([
    "corporate_income_statement",
    "corporate_balance_sheet",
    "corporate_cash_flow",
    "personal_budget",
    "corporate_budget",
    "portfolio_transactions",
    "forecast_assumptions",
  ]),
  columnMapping: z.record(z.string(), z.string()).default({}),
  currency: z.string().min(3).max(6).default("USD"),
  fiscalPeriod: z.string().min(1).default("FY2026"),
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

export async function GET() {
  const auth = await getServerAuthContext();
  const actorKey = auth.authenticated && auth.userId ? auth.userId : "guest_session";
  const { files, imports } = getStores();

  const ownedFileIds = new Set(
    Array.from(files.values())
      .filter((f) => f.ownerUserId === actorKey)
      .map((f) => f.id)
  );

  return NextResponse.json({
    ok: true,
    imports: imports.filter((imp) => ownedFileIds.has(imp.fileId)),
  });
}

export async function POST(request: NextRequest) {
  const auth = await getServerAuthContext();
  const actorKey = auth.authenticated && auth.userId ? auth.userId : "guest_session";

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsedBody = ImportRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json(
      { error: "Invalid import payload.", details: parsedBody.error.flatten() },
      { status: 400 }
    );
  }

  const { fileId, sheetName, targetDestination, columnMapping, currency, fiscalPeriod } = parsedBody.data;
  const { files, imports } = getStores();
  const fileRec = files.get(fileId);

  if (!fileRec) {
    return NextResponse.json({ error: "Uploaded file record not found." }, { status: 404 });
  }
  if (fileRec.ownerUserId !== actorKey) {
    return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
  }
  if (fileRec.processingStatus === "Failed") {
    return NextResponse.json(
      { error: fileRec.errorMessage || "Cannot import a file whose parsing failed." },
      { status: 422 }
    );
  }

  const selectedSheet =
    fileRec.sheets.find((s) => s.name === sheetName) || fileRec.sheets[0];

  if (!selectedSheet || selectedSheet.rows.length === 0) {
    return NextResponse.json(
      { error: "No extracted data rows available to import." },
      { status: 422 }
    );
  }

  const fieldToCol: Record<string, string> = {};
  for (const [srcCol, targetField] of Object.entries(columnMapping)) {
    if (targetField && targetField !== "ignore") {
      fieldToCol[targetField] = srcCol;
    }
  }

  let rowsImported = 0;
  let rowsSkipped = 0;
  const metrics: Record<string, number | string> = {
    sourceFile: fileRec.originalFilename,
    period: fiscalPeriod,
    currency,
  };

  if (targetDestination === "corporate_budget" || targetDestination === "personal_budget") {
    let totalPlanned = 0;
    let totalActual = 0;
    for (let idx = 0; idx < selectedSheet.rows.length; idx++) {
      const r = selectedSheet.rows[idx];
      const cat = String((fieldToCol.category ? r[fieldToCol.category] : Object.values(r)[0]) || "").trim();
      if (!cat) {
        rowsSkipped++;
        continue;
      }
      const planned = parseFinancialNumber(fieldToCol.planned_amount ? r[fieldToCol.planned_amount] : Object.values(r)[1]) ?? 0;
      const actual = parseFinancialNumber(fieldToCol.actual_amount ? r[fieldToCol.actual_amount] : Object.values(r)[2]) ?? 0;
      totalPlanned += planned;
      totalActual += actual;
      rowsImported++;
    }
    metrics.totalPlanned = Number(totalPlanned.toFixed(2));
    metrics.totalActual = Number(totalActual.toFixed(2));
    metrics.variance = Number((totalPlanned - totalActual).toFixed(2));
  } else if (targetDestination === "portfolio_transactions") {
    let totalNotional = 0;
    for (const r of selectedSheet.rows) {
      const sym = String((fieldToCol.symbol ? r[fieldToCol.symbol] : Object.values(r)[0]) || "").trim().toUpperCase();
      const qty = parseFinancialNumber(fieldToCol.quantity ? r[fieldToCol.quantity] : Object.values(r)[2]);
      const px = parseFinancialNumber(fieldToCol.price ? r[fieldToCol.price] : Object.values(r)[3]);
      if (!sym || qty === null || px === null) {
        rowsSkipped++;
        continue;
      }
      rowsImported++;
      totalNotional += Math.abs(qty * px);
    }
    metrics.totalNotional = Number(totalNotional.toFixed(2));
  } else {
    let sumPrimary = 0;
    let sumSecondary = 0;
    for (const r of selectedSheet.rows) {
      const v1 = parseFinancialNumber(fieldToCol.revenue ? r[fieldToCol.revenue] : Object.values(r)[1]);
      const v2 = parseFinancialNumber(
        fieldToCol.net_income
          ? r[fieldToCol.net_income]
          : fieldToCol.operating_expenses
            ? r[fieldToCol.operating_expenses]
            : Object.values(r)[2]
      );
      if (v1 === null && v2 === null) {
        rowsSkipped++;
        continue;
      }
      rowsImported++;
      sumPrimary += v1 ?? 0;
      sumSecondary += v2 ?? 0;
    }
    metrics.primaryTotal = Number(sumPrimary.toFixed(2));
    metrics.secondaryTotal = Number(sumSecondary.toFixed(2));
  }

  if (rowsImported === 0) {
    return NextResponse.json(
      { error: "No valid rows could be imported with the selected column mapping." },
      { status: 422 }
    );
  }

  fileRec.processingStatus = "Imported";
  fileRec.detectedCurrency = currency;
  fileRec.detectedPeriod = fiscalPeriod;
  files.set(fileId, fileRec);

  const batch: ImportedBatchSummary = {
    batchId: crypto.randomUUID(),
    fileId,
    originalFilename: fileRec.originalFilename,
    targetDestination,
    currency,
    fiscalPeriod,
    rowsImported,
    rowsSkipped,
    metrics,
    importedAt: new Date().toISOString(),
  };

  imports.unshift(batch);

  return NextResponse.json({
    ok: true,
    batch,
    file: fileRec,
  });
}
