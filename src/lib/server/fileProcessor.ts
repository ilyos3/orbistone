import crypto from "crypto";
import zlib from "zlib";

export type SupportedFileType = "csv" | "xlsx" | "xls" | "pdf";
export type FileProcessingStatus =
  | "Uploaded"
  | "Processing"
  | "Awaiting Review"
  | "Ready to Import"
  | "Imported"
  | "Failed";

export interface ParsedSheetPreview {
  name: string;
  headers: string[];
  rows: Record<string, string | number | null>[];
  rowCount: number;
}

export interface FileParseResult {
  status: FileProcessingStatus;
  fileType: SupportedFileType;
  detectedDataType:
    | "corporate_financials"
    | "personal_budget"
    | "corporate_budget"
    | "portfolio_transactions"
    | "forecast_assumptions"
    | "unknown";
  detectedCurrency: string;
  detectedPeriod: string;
  sheets: ParsedSheetPreview[];
  suggestedMapping: Record<string, string>;
  warnings: string[];
  errorMessage: string | null;
  rawTextExcerpt?: string;
}

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export function computeSha256(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

export function detectSupportedType(filename: string, mimeType: string): SupportedFileType | null {
  const lowerName = filename.toLowerCase();
  const lowerMime = (mimeType || "").toLowerCase();

  if (lowerName.endsWith(".csv") || lowerMime.includes("csv")) return "csv";
  if (lowerName.endsWith(".xlsx") || lowerMime.includes("spreadsheetml.sheet")) return "xlsx";
  if (lowerName.endsWith(".xls") || lowerMime.includes("ms-excel")) return "xls";
  if (lowerName.endsWith(".pdf") || lowerMime.includes("application/pdf")) return "pdf";
  return null;
}

export function parseFinancialNumber(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (raw === null || raw === undefined) return null;
  const str = String(raw).trim();
  if (!str || str === "-" || str === "—" || str.toLowerCase() === "n/a") return null;

  const isParenNegative = /^\(.*\)$/.test(str);
  const cleaned = str
    .replace(/^\(|\)$/g, "")
    .replace(/[$€£¥₩,\s]/g, "")
    .replace(/KRW|USD|EUR|GBP|JPY/gi, "");

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return isParenNegative ? -Math.abs(parsed) : parsed;
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

function parseCsvBuffer(buf: Buffer, filename: string): FileParseResult {
  const text = buf.toString("utf8").replace(/^\uFEFF/, "");
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      status: "Failed",
      fileType: "csv",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: "CSV file must contain a header row and at least one data row.",
    };
  }

  const rawHeaders = splitCsvLine(lines[0]);
  const headers = rawHeaders.map((h, idx) => h || `Column_${idx + 1}`);
  const rows: Record<string, string | number | null>[] = [];
  const warnings: string[] = [];

  for (let r = 1; r < lines.length; r++) {
    const cells = splitCsvLine(lines[r]);
    if (cells.length !== headers.length) {
      warnings.push(`Row ${r + 1}: column count (${cells.length}) differs from header (${headers.length}).`);
    }
    const rowObj: Record<string, string | number | null> = {};
    headers.forEach((h, idx) => {
      const val = cells[idx] ?? "";
      const num = parseFinancialNumber(val);
      rowObj[h] = num !== null && val !== "" ? num : val || null;
    });
    rows.push(rowObj);
  }

  const inferred = inferStructure(headers, rows, filename, text);
  return {
    ...inferred,
    status: rows.length > 0 ? "Awaiting Review" : "Failed",
    fileType: "csv",
    sheets: [{ name: filename.replace(/\.csv$/i, "") || "Sheet1", headers, rows: rows.slice(0, 200), rowCount: rows.length }],
    warnings,
    errorMessage: rows.length > 0 ? null : "No usable rows found in CSV.",
  };
}

// Lightweight ZIP central-directory / local-file extractor for .xlsx XML sheets
function extractZipEntries(buf: Buffer): Record<string, Buffer> {
  const entries: Record<string, Buffer> = {};
  let offset = 0;
  while (offset + 30 <= buf.length) {
    const sig = buf.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const compression = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > buf.length) break;
    const entryName = buf.subarray(nameStart, nameEnd).toString("utf8");
    const dataStart = nameEnd + extraLen;
    const dataEnd = dataStart + compSize;
    if (dataEnd > buf.length) break;

    const rawSlice = buf.subarray(dataStart, dataEnd);
    try {
      if (compression === 0) {
        entries[entryName] = Buffer.from(rawSlice);
      } else if (compression === 8) {
        entries[entryName] = zlib.inflateRawSync(rawSlice);
      }
    } catch {
      // Skip corrupt zip entry
    }
    offset = dataEnd;
  }
  return entries;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function colRefToIndex(ref: string): number {
  const letters = ref.replace(/[^A-Z]/gi, "").toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

function parseXlsxBuffer(buf: Buffer, filename: string): FileParseResult {
  const entries = extractZipEntries(buf);
  const sheetKeys = Object.keys(entries)
    .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
    .sort();

  if (sheetKeys.length === 0) {
    return {
      status: "Failed",
      fileType: "xlsx",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: "No worksheet XML entries found inside XLSX archive.",
    };
  }

  const sharedStrings: string[] = [];
  const ssXml = entries["xl/sharedStrings.xml"]?.toString("utf8") || "";
  const siMatches = ssXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/gi);
  for (const m of siMatches) {
    const textParts = Array.from(m[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/gi)).map((t) =>
      decodeXmlEntities(t[1])
    );
    sharedStrings.push(textParts.join(""));
  }

  const sheets: ParsedSheetPreview[] = [];
  const allWarnings: string[] = [];

  sheetKeys.forEach((key, sIdx) => {
    const xml = entries[key].toString("utf8");
    const rowMatches = Array.from(xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/gi));
    const grid: string[][] = [];

    for (const rm of rowMatches) {
      const cells: string[] = [];
      const cellMatches = Array.from(rm[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/gi));
      for (const cm of cellMatches) {
        const attrs = cm[1];
        const body = cm[2];
        const refMatch = attrs.match(/\br="([A-Z0-9]+)"/i);
        const colIdx = refMatch ? colRefToIndex(refMatch[1]) : cells.length;
        const typeMatch = attrs.match(/\bt="([^"]+)"/i);
        const cellType = typeMatch ? typeMatch[1] : "";

        let val = "";
        if (cellType === "inlineStr") {
          const tMatch = body.match(/<t\b[^>]*>([\s\S]*?)<\/t>/i);
          val = tMatch ? decodeXmlEntities(tMatch[1]) : "";
        } else {
          const vMatch = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
          const rawV = vMatch ? decodeXmlEntities(vMatch[1]) : "";
          if (cellType === "s") {
            const idx = Number(rawV);
            val = Number.isInteger(idx) && sharedStrings[idx] !== undefined ? sharedStrings[idx] : rawV;
          } else {
            val = rawV;
          }
        }
        cells[colIdx] = val.trim();
      }
      if (cells.some((c) => c !== undefined && c !== "")) {
        grid.push(cells.map((c) => c ?? ""));
      }
    }

    if (grid.length >= 2) {
      const maxCols = Math.max(...grid.map((r) => r.length));
      const headers = Array.from({ length: maxCols }, (_, i) => grid[0][i] || `Column_${i + 1}`);
      const rows: Record<string, string | number | null>[] = grid.slice(1).map((r) => {
        const obj: Record<string, string | number | null> = {};
        headers.forEach((h, i) => {
          const raw = r[i] ?? "";
          const num = parseFinancialNumber(raw);
          obj[h] = num !== null && raw !== "" ? num : raw || null;
        });
        return obj;
      });
      sheets.push({
        name: `Sheet${sIdx + 1}`,
        headers,
        rows: rows.slice(0, 200),
        rowCount: rows.length,
      });
    } else {
      allWarnings.push(`Sheet${sIdx + 1}: insufficient populated rows for tabular import.`);
    }
  });

  if (sheets.length === 0) {
    return {
      status: "Failed",
      fileType: "xlsx",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: allWarnings,
      errorMessage: "Unable to parse readable rows from XLSX worksheets.",
    };
  }

  const primary = sheets[0];
  const inferred = inferStructure(primary.headers, primary.rows, filename, JSON.stringify(primary.rows));
  return {
    ...inferred,
    status: "Awaiting Review",
    fileType: "xlsx",
    sheets,
    warnings: allWarnings,
    errorMessage: null,
  };
}

interface PdfTextLine {
  y: number;
  fragments: { x: number; text: string }[];
}

interface PdfStatementLine {
  text: string;
  values: (number | null)[];
}

const PDF_MAX_PAGES = 300;
const PDF_VALUE_PATTERN =
  /(?:\(\s*[$€£¥₩]?\s*-?\d[\d,]*(?:\.\d+)?\s*\)|-?\s*[$€£¥₩]?\s*\d[\d,]*(?:\.\d+)?|[—–-])/g;

function getPdfStatementName(text: string): string | null {
  const heading = text.replace(/\s+/g, " ").trim();
  if (
    /^(?:(?:consolidated|historical|forecast|projected)\s+)?(?:balance sheets?|statement of financial position)(?:\s+(?:as of|at|for)\b.*)?(?:\s*\([^)]*\))?$/i.test(
      heading
    )
  ) {
    return "Balance Sheet";
  }
  if (
    /^(?:(?:consolidated|historical|forecast|projected)\s+)?(?:cash flow statement|statement of cash flows?)(?:\s+(?:as of|at|for)\b.*)?(?:\s*\([^)]*\))?$/i.test(
      heading
    )
  ) {
    return "Cash Flow Statement";
  }
  if (
    /^(?:(?:consolidated|historical|forecast|projected)\s+)?(?:income statement|statement of (?:income|operations|earnings)|profit and loss(?: statement)?|p&l)(?:\s+(?:as of|at|for)\b.*)?(?:\s*\([^)]*\))?$/i.test(
      heading
    )
  ) {
    return "Income Statement";
  }
  return null;
}

function parsePdfStatementLines(lines: string[]): {
  sheets: ParsedSheetPreview[];
} {
  const sections = new Map<
    string,
    { rows: PdfStatementLine[]; periods: Map<string, string> }
  >();
  let activeSection: string | null = null;
  let sawStatementHeading = false;

  const getSection = (name: string) => {
    let section = sections.get(name);
    if (!section) {
      section = { rows: [], periods: new Map() };
      sections.set(name, section);
    }
    return section;
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+/g, " ").trim();
    if (!line) continue;

    const sectionName = getPdfStatementName(line);
    if (sectionName) {
      activeSection = sectionName;
      sawStatementHeading = true;
      getSection(sectionName);
      continue;
    }

    if (!sawStatementHeading) activeSection = "Financial Statements";
    if (!activeSection) continue;

    const periodMatches = Array.from(
      line.matchAll(/\b(?:(?:FY|Q[1-4])\s*)?(?:19|20)\d{2}(?:\s*(?:A|E|F))?\b/gi),
      (match) => match[0].replace(/\s+/g, "").toUpperCase()
    );
    const valueMatches = Array.from(line.matchAll(PDF_VALUE_PATTERN));
    const label = valueMatches.length
      ? line.slice(0, valueMatches[0].index).replace(/[\s:|,;]+$/g, "").trim()
      : line;

    if (
      periodMatches.length > 0 &&
      (!label ||
        /^(?:FY|FYE|actuals?|forecasts?|historicals?|periods?|year ended|fiscal year|all figures in .{1,60}|(?:amounts? )?(?:in )?(?:USD|EUR|GBP|JPY|KRW)(?: (?:thousands|millions))?)$/i.test(
          label
        ))
    ) {
      for (const period of periodMatches) getSection(activeSection).periods.set(period, period);
      continue;
    }

    if (!valueMatches.length || !label || label.length > 160) continue;
    const values = valueMatches.map((match) => parseFinancialNumber(match[0]));
    if (!values.some((value) => value !== null)) continue;

    getSection(activeSection).rows.push({ text: label, values });
  }

  const sheets = Array.from(sections, ([name, section]) => {
    if (sawStatementHeading && name === "Financial Statements") return null;
    const { rows } = section;
    const valueColumnCount = Math.max(0, ...rows.map((row) => row.values.length));
    const detectedPeriods = Array.from(section.periods.values());
    const valueHeaders =
      detectedPeriods.length <= valueColumnCount
        ? [
            ...detectedPeriods,
            ...Array.from(
              { length: valueColumnCount - detectedPeriods.length },
              (_, index) => `Value ${detectedPeriods.length + index + 1}`
            ),
          ]
        : Array.from({ length: valueColumnCount }, (_, index) => `Value ${index + 1}`);
    const headers = ["Line Item", ...valueHeaders];
    const previewRows = rows.slice(0, 200).map((row) => {
      const result: Record<string, string | number | null> = { "Line Item": row.text };
      valueHeaders.forEach((header, index) => {
        result[header] = row.values[index] ?? null;
      });
      return result;
    });

    return { name, headers, rows: previewRows, rowCount: rows.length };
  }).filter((sheet): sheet is ParsedSheetPreview => sheet !== null && sheet.rowCount > 0);

  return { sheets };
}

async function parsePdfBuffer(buf: Buffer, filename: string): Promise<FileParseResult> {
  const header = buf.subarray(0, 8).toString("ascii");
  if (!header.startsWith("%PDF-")) {
    return {
      status: "Failed",
      fileType: "pdf",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: "Invalid PDF signature; file header is not a valid PDF document.",
    };
  }

  try {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buf),
      useSystemFonts: true,
    });
    const document = await loadingTask.promise;

    if (document.numPages > PDF_MAX_PAGES) {
      await loadingTask.destroy();
      return {
        status: "Failed",
        fileType: "pdf",
        detectedDataType: "unknown",
        detectedCurrency: "USD",
        detectedPeriod: "Unspecified",
        sheets: [],
        suggestedMapping: {},
        warnings: [],
        errorMessage: `PDF has ${document.numPages} pages; the maximum supported for extraction is ${PDF_MAX_PAGES}.`,
      };
    }

    const lines: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageLines: PdfTextLine[] = [];

      for (const item of content.items) {
        if (!("str" in item) || !("transform" in item)) continue;
        const text = typeof item.str === "string" ? item.str.trim() : "";
        const transform = item.transform;
        if (!text || !Array.isArray(transform)) continue;
        const x = Number(transform[4]);
        const y = Number(transform[5]);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

        let line = pageLines.find((candidate) => Math.abs(candidate.y - y) <= 2.5);
        if (!line) {
          line = { y, fragments: [] };
          pageLines.push(line);
        }
        line.fragments.push({ x, text });
      }

      lines.push(
        ...pageLines
          .filter((line) => line.y > 24)
          .sort((a, b) => b.y - a.y)
          .map((line) =>
            line.fragments
              .sort((a, b) => a.x - b.x)
              .map((fragment) => fragment.text)
              .join(" ")
              .replace(/\s+/g, " ")
              .trim()
          )
          .filter(Boolean)
      );
      page.cleanup();
    }
    await loadingTask.destroy();

    const combinedText = lines.join("\n");
    if (combinedText.length < 15) {
      return {
        status: "Failed",
        fileType: "pdf",
        detectedDataType: "unknown",
        detectedCurrency: "USD",
        detectedPeriod: "Unspecified",
        sheets: [],
        suggestedMapping: {},
        warnings: [
          "PDF has no usable text layer. Scanned/image PDFs require OCR before statement extraction.",
        ],
        errorMessage:
          "No extractable text found in PDF. Use a text-based PDF or export the statement to CSV/Excel.",
      };
    }

    const parsedStatements = parsePdfStatementLines(lines);
    if (parsedStatements.sheets.length === 0) {
      return {
        status: "Failed",
        fileType: "pdf",
        detectedDataType: "unknown",
        detectedCurrency: "USD",
        detectedPeriod: "Unspecified",
        sheets: [],
        suggestedMapping: {},
        warnings: [
          "Text was extracted, but no statement rows with readable numeric values were detected. Review the document layout or use CSV/Excel.",
        ],
        errorMessage: "Could not identify structured statement rows in this PDF.",
        rawTextExcerpt: combinedText.slice(0, 2000),
      };
    }

    const allHeaders = parsedStatements.sheets.flatMap((sheet) => sheet.headers);
    const inferred = inferStructure(allHeaders, [], filename, combinedText);
    const firstPeriod = parsedStatements.sheets
      .flatMap((sheet) => sheet.headers.slice(1))
      .find((header) => !/^Value \d+$/.test(header));
    return {
      ...inferred,
      detectedPeriod: firstPeriod ?? "Unspecified",
      status: "Awaiting Review",
      fileType: "pdf",
      sheets: parsedStatements.sheets,
      warnings: [
        "PDF statement rows and amounts are automatically extracted and may be misaligned. Verify every period and value against the original before using them.",
        "Scanned/image-only pages are not OCR-processed; monetary values are not automatically rescaled from thousands or millions.",
        "Column sums are raw arithmetic only, not statement totals; subtotals may be double-counted.",
      ],
      errorMessage: null,
      rawTextExcerpt: combinedText.slice(0, 2000),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown PDF parsing error.";
    const detail = error instanceof Error ? error.name : "Unknown parser error";
    const reason = /password/i.test(message)
      ? "This PDF is password-protected. Remove the password and upload it again."
      : `PDF could not be decoded (${detail}). Confirm it opens correctly, then export a text-based PDF or CSV/Excel file.`;
    return {
      status: "Failed",
      fileType: "pdf",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: reason,
    };
  }
}

function inferStructure(
  headers: string[],
  rows: Record<string, string | number | null>[],
  filename: string,
  sampleText: string
): Omit<FileParseResult, "status" | "fileType" | "sheets" | "warnings" | "errorMessage"> {
  const joined = `${filename} ${headers.join(" ")} ${sampleText.slice(0, 500)}`.toLowerCase();

  let detectedCurrency = "USD";
  if (joined.includes("₩") || joined.includes("krw")) detectedCurrency = "KRW";
  else if (joined.includes("€") || joined.includes("eur")) detectedCurrency = "EUR";
  else if (joined.includes("£") || joined.includes("gbp")) detectedCurrency = "GBP";
  else if (joined.includes("¥") || joined.includes("jpy")) detectedCurrency = "JPY";

  const periodMatch = joined.match(/\b(20\d{2}[-_ ]?(?:q[1-4]|h[12]|fy)?|q[1-4]\s*20\d{2})\b/i);
  const detectedPeriod = periodMatch ? periodMatch[0].toUpperCase() : "FY2026";

  let detectedDataType: FileParseResult["detectedDataType"] = "corporate_financials";
  if (joined.includes("side") && (joined.includes("buy") || joined.includes("sell") || joined.includes("symbol"))) {
    detectedDataType = "portfolio_transactions";
  } else if (joined.includes("personal") && (joined.includes("budget") || joined.includes("expense") || joined.includes("salary"))) {
    detectedDataType = "personal_budget";
  } else if (joined.includes("budget") || joined.includes("planned") || joined.includes("actual")) {
    detectedDataType = "corporate_budget";
  } else if (joined.includes("forecast") || joined.includes("growth_rate") || joined.includes("assumption")) {
    detectedDataType = "forecast_assumptions";
  }

  const suggestedMapping: Record<string, string> = {};
  for (const h of headers) {
    const hl = h.toLowerCase();
    if (hl.includes("revenue") || hl.includes("sales")) suggestedMapping[h] = "revenue";
    else if (hl.includes("cogs") || hl.includes("cost of goods") || hl.includes("cost of revenue")) suggestedMapping[h] = "cogs";
    else if (hl.includes("opex") || hl.includes("operating expense")) suggestedMapping[h] = "operating_expenses";
    else if (hl.includes("net income") || hl.includes("net profit")) suggestedMapping[h] = "net_income";
    else if (hl.includes("cash") && !hl.includes("flow")) suggestedMapping[h] = "cash_and_equivalents";
    else if (hl.includes("receivable")) suggestedMapping[h] = "accounts_receivable";
    else if (hl.includes("symbol") || hl.includes("ticker")) suggestedMapping[h] = "symbol";
    else if (hl.includes("side") || hl.includes("action")) suggestedMapping[h] = "side";
    else if (hl.includes("quantity") || hl.includes("qty") || hl.includes("shares")) suggestedMapping[h] = "quantity";
    else if (hl.includes("price")) suggestedMapping[h] = "price";
    else if (hl.includes("category")) suggestedMapping[h] = "category";
    else if (hl.includes("planned") || hl.includes("budget")) suggestedMapping[h] = "planned_amount";
    else if (hl.includes("actual") || hl.includes("amount")) suggestedMapping[h] = "actual_amount";
  }

  void rows;
  return {
    detectedDataType,
    detectedCurrency,
    detectedPeriod,
    suggestedMapping,
  };
}

export async function processUploadedFileBuffer(params: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
}): Promise<FileParseResult> {
  const { buffer, filename, mimeType } = params;

  if (!buffer || buffer.byteLength === 0) {
    return {
      status: "Failed",
      fileType: "csv",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: "Uploaded file is empty (0 bytes).",
    };
  }

  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    return {
      status: "Failed",
      fileType: "csv",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: `File exceeds maximum allowed size of ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`,
    };
  }

  const detectedType = detectSupportedType(filename, mimeType);
  if (!detectedType) {
    return {
      status: "Failed",
      fileType: "csv",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage: "Unsupported file format. Supported types: CSV, XLSX, XLS, PDF.",
    };
  }

  if (detectedType === "csv") {
    return parseCsvBuffer(buffer, filename);
  }
  if (detectedType === "xlsx") {
    return parseXlsxBuffer(buffer, filename);
  }
  if (detectedType === "xls") {
    // Attempt XML/spreadsheet or ZIP fallback; binary BIFF8 .xls without OLE parser fails cleanly with actionable message
    if (buffer.subarray(0, 2).toString("ascii") === "PK") {
      return { ...parseXlsxBuffer(buffer, filename), fileType: "xls" };
    }
    const asText = buffer.toString("utf8");
    if (asText.includes("<Workbook") || asText.includes("<Table")) {
      return { ...parseCsvBuffer(Buffer.from(asText.replace(/<[^>]+>/g, ",")), filename), fileType: "xls" };
    }
    return {
      status: "Failed",
      fileType: "xls",
      detectedDataType: "unknown",
      detectedCurrency: "USD",
      detectedPeriod: "Unspecified",
      sheets: [],
      suggestedMapping: {},
      warnings: [],
      errorMessage:
        "Legacy binary .XLS workbook could not be parsed reliably. Save/export the file as .XLSX or .CSV and re-upload.",
    };
  }

  return parsePdfBuffer(buffer, filename);
}
