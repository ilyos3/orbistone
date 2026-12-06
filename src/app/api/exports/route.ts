import zlib from "node:zlib";
import { NextRequest, NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { attachGuestSessionCookie, getRequestActor } from "@/lib/server/requestActor";
import type { ImportedBatchSummary } from "@/app/api/imports/route";
import type { FileRecord } from "@/app/api/files/route";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adaptDbActualsToCanonical,
  buildNormalizedPeriodStatements,
  type DbCorporateActualRow,
  type NormalizedPeriodStatement,
} from "@/lib/financial-data";

export const dynamic = "force-dynamic";

function escapeCsvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeXml(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries: Array<{ name: string; data: Buffer }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const uncompressed = entry.data;
    const compressed = zlib.deflateRawSync(uncompressed);
    const checksum = crc32(uncompressed);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const localDir = Buffer.concat(localParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(localDir.length, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([localDir, centralDir, eocd]);
}

function colIndexToLetters(idx: number): string {
  let n = idx + 1;
  let letters = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

function buildXlsxWorkbook(rows: Array<Array<string | number>>): Buffer {
  const sheetRowsXml = rows
    .map((row, rIdx) => {
      const cellsXml = row
        .map((val, cIdx) => {
          const ref = `${colIndexToLetters(cIdx)}${rIdx + 1}`;
          if (typeof val === "number" && Number.isFinite(val)) {
            return `<c r="${ref}"><v>${val}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(val)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rIdx + 1}">${cellsXml}</row>`;
    })
    .join("");

  const contentTypes = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Financial Statements" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`;

  const sheetXml = `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${sheetRowsXml}</sheetData>
</worksheet>`;

  return buildZipBuffer([
    { name: "[Content_Types].xml", data: Buffer.from(contentTypes, "utf8") },
    { name: "_rels/.rels", data: Buffer.from(rootRels, "utf8") },
    { name: "xl/workbook.xml", data: Buffer.from(workbookXml, "utf8") },
    { name: "xl/_rels/workbook.xml.rels", data: Buffer.from(workbookRels, "utf8") },
    { name: "xl/worksheets/sheet1.xml", data: Buffer.from(sheetXml, "utf8") },
  ]);
}

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildSimplePdf(lines: string[]): Buffer {
  const safeLines = lines.slice(0, 42).map((l) => l.replace(/[^\x20-\x7E]/g, " "));
  const streamOps: string[] = ["BT", "/F1 10 Tf", "40 750 Td", "14 TL"];
  safeLines.forEach((line, idx) => {
    if (idx === 0) {
      streamOps.push(`(${escapePdfText(line)}) Tj`);
    } else {
      streamOps.push(`T* (${escapePdfText(line)}) Tj`);
    }
  });
  streamOps.push("ET");
  const contentStream = streamOps.join("\n");

  const obj1 = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n";
  const obj2 = "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n";
  const obj3 =
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n";
  const obj4 = `4 0 obj << /Length ${Buffer.byteLength(contentStream, "utf8")} >> stream\n${contentStream}\nendstream endobj\n`;
  const obj5 = "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n";

  const header = "%PDF-1.4\n";
  const chunks = [header, obj1, obj2, obj3, obj4, obj5];
  const offsets: number[] = [0];
  let pos = Buffer.byteLength(header, "utf8");
  for (let i = 1; i < chunks.length; i++) {
    offsets.push(pos);
    pos += Buffer.byteLength(chunks[i], "utf8");
  }

  const xrefStart = pos;
  const xrefLines = [
    `xref`,
    `0 ${offsets.length}`,
    `0000000000 65535 f `,
    ...offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n `),
  ];
  const trailer = `trailer << /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(chunks.join("") + xrefLines.join("\n") + "\n" + trailer, "utf8");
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

  let batches: ImportedBatchSummary[] = [];
  let statements: NormalizedPeriodStatement[] = [];

  if (auth.authenticated && auth.userId) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase is not configured.", code: "SUPABASE_NOT_CONFIGURED" },
        { status: 503 }
      );
    }

    const [{ data: batchRows, error: batchError }, { data: actualRows, error: actualsError }] =
      await Promise.all([
        supabase
          .from("import_batches")
          .select(
            "id, file_id, target_destination, currency, fiscal_period, rows_imported, rows_skipped, summary_json, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(25),
        supabase
          .from("corporate_actuals")
          .select(
            "id, import_batch_id, file_id, statement_type, period_label, line_item, source_amount, scale_multiplier, amount, currency, source_row_number"
          )
          .order("created_at", { ascending: false })
          .limit(10000),
      ]);

    if (batchError || actualsError) {
      return NextResponse.json(
        { error: `Could not load export data: ${batchError?.message || actualsError?.message}` },
        { status: 500 }
      );
    }

    batches = (batchRows ?? []).map((row) => {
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

    const canonical = adaptDbActualsToCanonical((actualRows ?? []) as DbCorporateActualRow[]);
    statements = buildNormalizedPeriodStatements(canonical);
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

  const dateStamp = new Date().toISOString().slice(0, 10);

  if (format === "xlsx") {
    const matrix: Array<Array<string | number>> = [
      [
        "Period",
        "Currency",
        "Revenue",
        "COGS",
        "Gross Profit",
        "Gross Margin %",
        "Operating Expenses",
        "Operating Profit",
        "Net Income",
        "Cash",
        "Total Assets",
        "Total Liabilities",
        "Equity",
        "Operating Cash Flow",
      ],
      ...statements.map((s) => [
        s.period,
        s.currency,
        s.revenue,
        s.cogs,
        s.grossProfit,
        s.grossMarginPct ?? "",
        s.operatingExpenses,
        s.operatingProfit,
        s.netIncome,
        s.cash,
        s.totalAssets,
        s.totalLiabilities,
        s.equity,
        s.operatingCashFlow,
      ]),
    ];
    if (matrix.length === 1) {
      matrix.push(["No normalized actuals available", "USD", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }
    const xlsxBuf = buildXlsxWorkbook(matrix);
    return attachGuestSessionCookie(
      new NextResponse(new Uint8Array(xlsxBuf), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="orbistone-${reportType}-${dateStamp}.xlsx"`,
          "Cache-Control": "no-store",
        },
      }),
      actor
    );
  }

  if (format === "pdf") {
    const pdfLines: string[] = [
      `ORBISTONE Corporate Finance Report (${reportType})`,
      `Generated: ${new Date().toISOString()} | Batches: ${batches.length}`,
      "------------------------------------------------------------------------",
    ];
    if (statements.length === 0) {
      pdfLines.push("No normalized actuals recorded yet. Upload and import a statement first.");
    } else {
      for (const s of statements) {
        pdfLines.push(
          `Period ${s.period} (${s.currency}): Rev=${s.revenue} | GP=${s.grossProfit} (${s.grossMarginPct ?? 0}%) | OpEx=${s.operatingExpenses} | EBIT=${s.operatingProfit} | NI=${s.netIncome}`
        );
      }
    }
    const pdfBuf = buildSimplePdf(pdfLines);
    return attachGuestSessionCookie(
      new NextResponse(new Uint8Array(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="orbistone-${reportType}-${dateStamp}.pdf"`,
          "Cache-Control": "no-store",
        },
      }),
      actor
    );
  }

  const lines: string[] = [
    [
      "Period",
      "Currency",
      "Revenue",
      "COGS",
      "Gross Profit",
      "Gross Margin %",
      "Operating Expenses",
      "Operating Profit",
      "Net Income",
      "Cash",
      "Total Assets",
      "Total Liabilities",
      "Equity",
      "Operating Cash Flow",
    ]
      .map(escapeCsvCell)
      .join(","),
  ];

  if (statements.length === 0) {
    lines.push(
      ["No actuals", "USD", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0", "0"]
        .map(escapeCsvCell)
        .join(",")
    );
  } else {
    for (const s of statements) {
      lines.push(
        [
          s.period,
          s.currency,
          s.revenue,
          s.cogs,
          s.grossProfit,
          s.grossMarginPct ?? "",
          s.operatingExpenses,
          s.operatingProfit,
          s.netIncome,
          s.cash,
          s.totalAssets,
          s.totalLiabilities,
          s.equity,
          s.operatingCashFlow,
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }
  }

  lines.push("");
  lines.push(["Batch ID", "Source File", "Destination", "Period", "Currency", "Rows Imported", "Rows Skipped"].map(escapeCsvCell).join(","));
  for (const b of batches) {
    lines.push(
      [b.batchId, b.originalFilename, b.targetDestination, b.fiscalPeriod, b.currency, b.rowsImported, b.rowsSkipped]
        .map(escapeCsvCell)
        .join(",")
    );
  }

  return attachGuestSessionCookie(
    new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="orbistone-${reportType}-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    }),
    actor
  );
}
