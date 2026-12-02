import { NextRequest, NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import type { ImportedBatchSummary } from "@/app/api/imports/route";

function escapeCsvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: NextRequest) {
  const auth = await getServerAuthContext();
  const actorKey = auth.authenticated && auth.userId ? auth.userId : "guest_session";
  const { searchParams } = new URL(request.url);
  const format = (searchParams.get("format") || "csv").toLowerCase();
  const reportType = (searchParams.get("type") || "financial_summary").toLowerCase();

  const g = globalThis as unknown as { __orbistoneImports?: ImportedBatchSummary[] };
  const batches = (g.__orbistoneImports || []).slice(0, 25);

  const lines: string[] = [
    ["ORBISTONE Export", reportType, `Owner:${actorKey}`, `Generated:${new Date().toISOString()}`].map(escapeCsvCell).join(","),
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

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
