import {
  autoDetectMapping,
  classifyWorkbookSheet,
  extractLinesFromPdfText,
  normalizeMessyMatrixToRows,
  parseCsvText,
  transformMappedRows,
  type CurrencyCode,
  type FinancialRow,
  type SheetClassification,
  type UnitScale,
} from "./financialDataEngine";

export interface ParsedSheetBundle {
  name: string;
  headers: string[];
  rows: Record<string, unknown>[];
  classification: SheetClassification;
}

export interface ParsedFinancialFileResult {
  fileName: string;
  fileType: "XLSX" | "XLS" | "CSV" | "PDF" | "JSON";
  sheets: ParsedSheetBundle[];
  rows: FinancialRow[];
  rawTextPreview?: string;
}

type ZipEntryMap = Record<string, Uint8Array>;

async function unzipEntriesFromCentralDirectory(buffer: ArrayBuffer): Promise<ZipEntryMap> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const entries: ZipEntryMap = {};

  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  const decoder = new TextDecoder();

  if (eocdOffset !== -1) {
    const cdSize = view.getUint32(eocdOffset + 12, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    let ptr = cdOffset;
    const cdEnd = Math.min(bytes.length, cdOffset + cdSize);

    while (ptr + 46 <= cdEnd) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);

      const entryName = decoder.decode(bytes.slice(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (entryName.endsWith("/") || localHeaderOffset + 30 > bytes.length) continue;
      if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;

      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      if (dataStart + compSize > bytes.length) continue;

      const compData = bytes.slice(dataStart, dataStart + compSize);
      if (method === 0) {
        entries[entryName] = compData;
      } else if (method === 8 && typeof DecompressionStream !== "undefined") {
        try {
          const ds = new DecompressionStream("deflate-raw");
          const writer = ds.writable.getWriter();
          void writer.write(compData);
          void writer.close();
          const outBuf = await new Response(ds.readable).arrayBuffer();
          entries[entryName] = new Uint8Array(outBuf);
        } catch {
          // Skip corrupt compressed entry
        }
      }
    }
    return entries;
  }

  let offset = 0;
  while (offset + 30 <= bytes.length) {
    if (view.getUint32(offset, true) !== 0x04034b50) break;
    const method = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const entryName = decoder.decode(bytes.slice(offset + 30, offset + 30 + nameLen));
    const dataStart = offset + 30 + nameLen + extraLen;
    const compData = bytes.slice(dataStart, dataStart + compSize);

    if (method === 0) {
      entries[entryName] = compData;
    } else if (method === 8 && typeof DecompressionStream !== "undefined") {
      try {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        void writer.write(compData);
        void writer.close();
        const outBuf = await new Response(ds.readable).arrayBuffer();
        entries[entryName] = new Uint8Array(outBuf);
      } catch {
        // Skip
      }
    }
    offset = dataStart + compSize;
  }

  return entries;
}

export async function extractSheetsFromXlsxBuffer(
  buffer: ArrayBuffer
): Promise<{ name: string; matrix: unknown[][] }[]> {
  const entries = await unzipEntriesFromCentralDirectory(buffer);
  const decoder = new TextDecoder();
  const parser = new DOMParser();

  const sharedStrings: string[] = [];
  const ssBytes = entries["xl/sharedStrings.xml"];
  if (ssBytes) {
    const ssDoc = parser.parseFromString(decoder.decode(ssBytes), "application/xml");
    ssDoc.querySelectorAll("si").forEach((si) => {
      const parts = Array.from(si.querySelectorAll("t")).map((t) => t.textContent ?? "");
      sharedStrings.push(parts.join(""));
    });
  }

  const relTargets: Record<string, string> = {};
  const relsBytes = entries["xl/_rels/workbook.xml.rels"];
  if (relsBytes) {
    const relsDoc = parser.parseFromString(decoder.decode(relsBytes), "application/xml");
    relsDoc.querySelectorAll("Relationship").forEach((rel) => {
      const id = rel.getAttribute("Id") ?? "";
      const target = rel.getAttribute("Target") ?? "";
      if (id && target) {
        relTargets[id] = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
      }
    });
  }

  const orderedSheets: { name: string; path: string }[] = [];
  const wbBytes = entries["xl/workbook.xml"];
  if (wbBytes) {
    const wbDoc = parser.parseFromString(decoder.decode(wbBytes), "application/xml");
    wbDoc.querySelectorAll("sheet").forEach((el, idx) => {
      const name = el.getAttribute("name") ?? `Sheet${idx + 1}`;
      const rId =
        el.getAttribute("r:id") ??
        el.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") ??
        "";
      const targetPath = (rId && relTargets[rId]) || `xl/worksheets/sheet${idx + 1}.xml`;
      orderedSheets.push({ name, path: targetPath });
    });
  }

  if (orderedSheets.length === 0) {
    Object.keys(entries)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort((a, b) => Number(a.match(/(\d+)/)?.[1] ?? 0) - Number(b.match(/(\d+)/)?.[1] ?? 0))
      .forEach((path, idx) => orderedSheets.push({ name: `Sheet${idx + 1}`, path }));
  }

  const colLettersToIndex = (ref: string): number => {
    const letters = ref.replace(/[^A-Z]/gi, "").toUpperCase();
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return Math.max(0, idx - 1);
  };

  const results: { name: string; matrix: unknown[][] }[] = [];

  for (const sheetMeta of orderedSheets) {
    const xmlBytes = entries[sheetMeta.path];
    if (!xmlBytes) continue;
    const doc = parser.parseFromString(decoder.decode(xmlBytes), "application/xml");
    const matrix: unknown[][] = [];

    doc.querySelectorAll("sheetData > row").forEach((rowEl) => {
      const rowArr: unknown[] = [];
      rowEl.querySelectorAll("c").forEach((cEl) => {
        const ref = cEl.getAttribute("r") ?? "";
        const cIdx = ref ? colLettersToIndex(ref) : rowArr.length;
        const type = cEl.getAttribute("t") ?? "";
        const vText = cEl.querySelector("v")?.textContent ?? "";
        const inlineText = Array.from(cEl.querySelectorAll("is t"))
          .map((n) => n.textContent ?? "")
          .join("");

        let val: string | number = "";
        if (type === "s") {
          val = sharedStrings[Number(vText)] ?? "";
        } else if (type === "inlineStr") {
          val = inlineText;
        } else if (type === "str") {
          val = vText;
        } else if (vText !== "") {
          const num = Number(vText);
          val = Number.isFinite(num) ? num : vText;
        }

        while (rowArr.length <= cIdx) rowArr.push("");
        rowArr[cIdx] = val;
      });
      if (rowArr.some((cell) => String(cell ?? "").trim() !== "")) {
        matrix.push(rowArr);
      }
    });

    if (matrix.length > 0) {
      results.push({ name: sheetMeta.name, matrix });
    }
  }

  return results;
}

export async function extractTextFromPdfBuffer(buffer: ArrayBuffer): Promise<string> {
  try {
    const pdfjs = await import("pdfjs-dist");
    if (typeof window !== "undefined" && pdfjs.GlobalWorkerOptions) {
      pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    }
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buffer.slice(0)),
      useWorkerFetch: false,
    });
    const pdf = await loadingTask.promise;
    const allLines: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lineBuckets: Record<number, { x: number; str: string }[]> = {};

      for (const item of textContent.items) {
        if (!("str" in item) || typeof item.str !== "string" || !item.str.trim()) continue;
        const transform = Array.isArray(item.transform) ? item.transform : [1, 0, 0, 1, 0, 0];
        const x = Number(transform[4] ?? 0);
        const y = Math.round(Number(transform[5] ?? 0) / 3) * 3;
        if (!lineBuckets[y]) lineBuckets[y] = [];
        lineBuckets[y].push({ x, str: item.str.trim() });
      }

      const sortedYs = Object.keys(lineBuckets)
        .map(Number)
        .sort((a, b) => b - a);
      for (const y of sortedYs) {
        const lineItems = (lineBuckets[y] ?? []).sort((a, b) => a.x - b.x);
        allLines.push(lineItems.map((i) => i.str).join("   "));
      }
    }

    const joined = allLines.join("\n").trim();
    if (joined.length > 0) return joined;
  } catch {
    // Fall back to raw text extraction below
  }

  const decoder = new TextDecoder("latin1");
  const rawLatin = decoder.decode(new Uint8Array(buffer));
  const parenChunks = Array.from(rawLatin.matchAll(/\(([^()]{2,160})\)/g)).map((m) => m[1]);
  if (parenChunks.length > 0) return parenChunks.join("\n");
  return rawLatin.replace(/[^\x20-\x7E\r\n]/g, " ");
}

export async function parseFinancialUploadFile(
  file: File,
  targetCurrency: CurrencyCode,
  targetUnit: UnitScale
): Promise<ParsedFinancialFileResult> {
  const lowerName = file.name.toLowerCase();
  const ext = lowerName.split(".").pop() ?? "";

  if (!["xlsx", "xls", "csv", "tsv", "pdf", "json"].includes(ext)) {
    throw new Error(`Unsupported file ".${ext}". Upload Excel (.xlsx, .xls), CSV, PDF, or JSON.`);
  }

  let combinedRows: FinancialRow[] = [];
  const sheets: ParsedSheetBundle[] = [];

  if (ext === "xlsx" || ext === "xls") {
    const buffer = await file.arrayBuffer();
    const extractedSheets = await extractSheetsFromXlsxBuffer(buffer);
    if (extractedSheets.length === 0) {
      throw new Error(
        `Could not extract worksheet XML from "${file.name}". If this is a legacy binary .xls file, save as .xlsx or .csv and re-upload.`
      );
    }

    for (const { name: sheetName, matrix } of extractedSheets) {
      const cleaned = normalizeMessyMatrixToRows(matrix, sheetName, targetCurrency, targetUnit);
      if (cleaned.rows.length === 0) continue;

      const classification = classifyWorkbookSheet(sheetName, cleaned.headers, cleaned.rows, file.name);
      const mapping = autoDetectMapping(cleaned.headers);
      const transformed = transformMappedRows({
        rawRows: cleaned.rows,
        mapping,
        targetCurrency,
        targetUnit,
        sourceUnitDefault: targetUnit,
      });

      sheets.push({
        name: sheetName,
        headers: cleaned.headers,
        rows: cleaned.rows,
        classification,
      });
      combinedRows = combinedRows.concat(transformed.rows);
    }

    return {
      fileName: file.name,
      fileType: ext.toUpperCase() as "XLSX" | "XLS",
      sheets,
      rows: combinedRows,
    };
  }

  if (ext === "csv" || ext === "tsv") {
    const text = await file.text();
    const parsed = parseCsvText(text);
    const mapping = autoDetectMapping(parsed.headers);
    const classification = classifyWorkbookSheet("CSV_Data", parsed.headers, parsed.rows, file.name);
    const transformed = transformMappedRows({
      rawRows: parsed.rows,
      mapping,
      targetCurrency,
      targetUnit,
      sourceUnitDefault: targetUnit,
    });

    return {
      fileName: file.name,
      fileType: "CSV",
      sheets: [{ name: "CSV_Data", headers: parsed.headers, rows: parsed.rows, classification }],
      rows: transformed.rows,
    };
  }

  if (ext === "pdf") {
    const buffer = await file.arrayBuffer();
    const text = await extractTextFromPdfBuffer(buffer);
    const extracted = extractLinesFromPdfText(text);
    const mapping = autoDetectMapping(extracted.headers);
    const classification = classifyWorkbookSheet("PDF_Report", extracted.headers, extracted.rows, file.name);
    const transformed = transformMappedRows({
      rawRows: extracted.rows,
      mapping,
      targetCurrency,
      targetUnit,
      sourceUnitDefault: targetUnit,
    });

    return {
      fileName: file.name,
      fileType: "PDF",
      sheets: [{ name: "PDF_Report", headers: extracted.headers, rows: extracted.rows, classification }],
      rows: transformed.rows,
      rawTextPreview: text.slice(0, 1500),
    };
  }

  const text = await file.text();
  const parsedJson = JSON.parse(text);
  const rawArr: unknown[] = Array.isArray(parsedJson)
    ? parsedJson
    : Array.isArray(parsedJson?.rows)
      ? parsedJson.rows
      : Array.isArray(parsedJson?.data)
        ? parsedJson.data
        : [];
  const arr = rawArr.filter(
    (item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null && !Array.isArray(item)
  );
  const headers = Array.from(new Set(arr.flatMap((item) => Object.keys(item))));
  const mapping = autoDetectMapping(headers);
  const classification = classifyWorkbookSheet("JSON_Payload", headers, arr, file.name);
  const transformed = transformMappedRows({
    rawRows: arr,
    mapping,
    targetCurrency,
    targetUnit,
    sourceUnitDefault: targetUnit,
  });

  return {
    fileName: file.name,
    fileType: "JSON",
    sheets: [{ name: "JSON_Payload", headers, rows: arr, classification }],
    rows: transformed.rows,
  };
}
