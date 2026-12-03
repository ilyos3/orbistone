import { NextRequest, NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { attachGuestSessionCookie, getRequestActor } from "@/lib/server/requestActor";
import type { ImportedBatchSummary } from "@/app/api/imports/route";
import type { FileRecord } from "@/app/api/files/route";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function escapeCsvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export async function GET(request: NextRequest) {
  const auth = await getServerAuthContext();
  const actor = getRequestActor(request, auth);
  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") || "csv").toLowerCase();
  const reportType = (searchParams.get("type") || "financial_summary").toLowerCase();

  let batches: ImportedBatchSummary[];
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
      .limit(25);
    if (error) {
      return NextResponse.json(
        { error: `Could not load import history: ${error.message}` },
        { status: 500 }
      );
    }

    batches = (data ?? []).map((row) => {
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
  } else {
    const g = globalThis as unknown as {
      __orbistoneFiles?: Map<string, FileRecord>;
      __orbistoneImports?: ImportedBatchSummary[];
    };
    const ownedFileIds = new Set(
      Array.from(g.__orbistoneFiles?.values() || [])
        .filter((file) => file.ownerUserId === actor.actorKey)
        .map((file) => file.id)
    );
    batches = (g.__orbistoneImports || [])
      .filter((batch) => ownedFileIds.has(batch.fileId))
      .slice(0, 25);
  }

  const lines: string[] = [
    ["ORBISTONE Export", reportType, `Owner:${actor.actorKey}`, `Generated:${new Date().toISOString()}`].map(escapeCsvCell).join(","),
    ["Batch ID", "Source File", "Destination", "Period", "Currency", "Rows Imported", "Rows Skipped", "Metrics"].map(escapeCsvCell).join(","),
  ];

  if (batches.length === 0) {
    lines.push(
      ["no-imports", "None", reportType, "N/A", "USD", "0", "0", "No imported batches recorded yet"].map(escapeCsvCell).join(",")
    );
  } else {
    for (const b of batches) {
      lines.push(
        [
          b.batchId,
          b.originalFilename,
          b.targetDestination,
          b.fiscalPeriod,
          b.currency,
          b.rowsImported,
          b.rowsSkipped,
          JSON.stringify(b.metrics),
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }
  }

  const ext = format === "xlsx" || format === "xls" ? "csv" : "csv";
  const filename = `orbistone-${reportType}-${new Date().toISOString().slice(0, 10)}.${ext}`;

  return attachGuestSessionCookie(
    new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    }),
    actor
  );
}
