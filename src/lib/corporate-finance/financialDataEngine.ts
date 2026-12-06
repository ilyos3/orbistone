export type StatementKind = "IS" | "BS" | "CF";
export type CurrencyCode = "USD" | "KRW" | "EUR" | "GBP";
export type UnitScale = "units" | "thousands" | "millions";
export type ValidationStatus = "pass" | "warn" | "fail";
export type DataSourceKind = "none" | "demo" | "uploaded";

export interface FinancialRow {
  id: string;
  rowNumber: number;
  period: string;
  asOfDate: string;
  statement: StatementKind;
  lineItem: string;
  amount: number;
  rawAmountText: string;
  currency: CurrencyCode;
  unit: UnitScale;
  isSubtotal?: boolean;
  lowConfidence?: boolean;
  confidenceReason?: string;
}

export interface ColumnMapping {
  period: string;
  statement: string;
  lineItem: string;
  amount: string;
  currency?: string;
  unit?: string;
}

export interface ValidationCheck {
  id: string;
  name: string;
  status: ValidationStatus;
  detail: string;
  formulaNote: string;
  offendingRowIds: string[];
  offendingRowNumbers: number[];
  weight: number;
}

export interface ValidationReport {
  score: number;
  formulaExplanation: string;
  errorsCount: number;
  warningsCount: number;
  checks: ValidationCheck[];
}

export interface DerivedMetricItem {
  id: string;
  label: string;
  valueText: string;
  formula: string;
  sourceRowIds: string[];
  sourceSummary: string;
}

export interface PeriodTrendPoint {
  period: string;
  asOfDate: string;
  revenue: number;
  grossProfit: number;
  ebitda: number;
  netIncome: number;
  operatingCashFlow: number;
  cashBalance: number;
}

export interface SavedDatasetRecord {
  id: string;
  name: string;
  sourceKind: DataSourceKind;
  currency: CurrencyCode;
  unit: UnitScale;
  periods: string[];
  rowCount: number;
  qualityScore: number;
  isVerified: boolean;
  savedAt: string;
  storageMode: "localStorage" | "account";
  rows: FinancialRow[];
}

export interface FinancialNote {
  id: string;
  text: string;
  period?: string;
  lineItem?: string;
  createdAt: string;
  updatedAt?: string;
  storageMode: "localStorage" | "account";
}

export const UNIT_MULTIPLIERS: Record<UnitScale, number> = {
  units: 1,
  thousands: 1_000,
  millions: 1_000_000,
};

export const ACTIVE_DATASET_STORAGE_KEY = "orbistone_active_financial_dataset_v1";
export const SAVED_DATASETS_STORAGE_KEY = "orbistone_saved_financial_datasets_v1";
export const NOTES_STORAGE_KEY = "orbistone_financial_data_notes_v1";

export function parseFinancialNumber(raw: unknown): {
  value: number | null;
  isPercent: boolean;
  error?: string;
} {
  if (typeof raw === "number") {
    return Number.isFinite(raw)
      ? { value: raw, isPercent: false }
      : { value: null, isPercent: false, error: "Non-finite number" };
  }
  if (raw === null || raw === undefined) {
    return { value: null, isPercent: false, error: "Missing amount" };
  }
  const str = String(raw).trim();
  if (!str) {
    return { value: null, isPercent: false, error: "Blank amount" };
  }

  const isPercent = str.endsWith("%");
  const isParensNegative = /^\(.*\)$/.test(str);
  const cleaned = str
    .replace(/^\(|\)$/g, "")
    .replace(/%$/, "")
    .replace(/\b(USD|KRW|EUR|GBP|JPY)\b/gi, "")
    .replace(/[$€£¥₩,\s]/g, "");

  if (!/^[+-]?\d+(\.\d+)?$/.test(cleaned)) {
    return { value: null, isPercent, error: `Invalid numeric token "${str}"` };
  }

  let num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return { value: null, isPercent, error: `Overflow numeric token "${str}"` };
  }
  if (isParensNegative && num > 0) {
    num = -num;
  }
  if (isPercent) {
    num = num / 100;
  }
  return { value: num, isPercent };
}

export function normalizePeriodAndDate(rawPeriod: unknown): {
  period: string;
  asOfDate: string;
  sortKey: number;
} {
  const s = String(rawPeriod ?? "").trim();
  if (!s) {
    return { period: "UNSPECIFIED", asOfDate: "N/A", sortKey: 99999999 };
  }

  const qMatch = s.match(/(?:FY)?(\d{4})\s*[-_ ]?Q([1-4])/i);
  if (qMatch) {
    const year = Number(qMatch[1]);
    const q = Number(qMatch[2]);
    const monthEndMap: Record<number, string> = {
      1: `${year}-03-31`,
      2: `${year}-06-30`,
      3: `${year}-09-30`,
      4: `${year}-12-31`,
    };
    return {
      period: `${year}-Q${q}`,
      asOfDate: monthEndMap[q],
      sortKey: year * 100 + q * 10,
    };
  }

  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = String(Number(isoMatch[2])).padStart(2, "0");
    const d = String(Number(isoMatch[3])).padStart(2, "0");
    return { period: `${y}-${m}`, asOfDate: `${y}-${m}-${d}`, sortKey: y * 10000 + Number(m) * 100 + Number(d) };
  }

  const usMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (usMatch) {
    const m = String(Number(usMatch[1])).padStart(2, "0");
    const d = String(Number(usMatch[2])).padStart(2, "0");
    const y = Number(usMatch[3]);
    return { period: `${y}-${m}`, asOfDate: `${y}-${m}-${d}`, sortKey: y * 10000 + Number(m) * 100 + Number(d) };
  }

  const fyMatch = s.match(/^(?:FY)?(\d{4})$/i);
  if (fyMatch) {
    const y = Number(fyMatch[1]);
    return {
      period: `FY${y}`,
      asOfDate: `${y}-12-31`,
      sortKey: y * 10000 + 1231,
    };
  }

  return { period: s, asOfDate: s, sortKey: 50000000 };
}

export function normalizeStatement(raw: unknown): StatementKind | null {
  const v = String(raw ?? "").trim().toUpperCase();
  if (["IS", "INCOME", "INCOME STATEMENT", "P&L", "PNL", "PROFIT AND LOSS"].includes(v)) {
    return "IS";
  }
  if (["BS", "BALANCE", "BALANCE SHEET"].includes(v)) {
    return "BS";
  }
  if (["CF", "CASH", "CASH FLOW", "CASH FLOW STATEMENT", "SCF"].includes(v)) {
    return "CF";
  }
  return null;
}

export function autoDetectMapping(headers: string[]): ColumnMapping {
  const findCol = (patterns: RegExp[]) =>
    headers.find((h) => patterns.some((p) => p.test(h.trim()))) ?? headers[0] ?? "";

  return {
    period: findCol([/^period$/i, /fiscal/i, /quarter/i, /date/i, /year/i]),
    statement: findCol([/^statement$/i, /stmt/i, /type/i, /fs_type/i]),
    lineItem: findCol([/line.?item/i, /account/i, /metric/i, /description/i, /item/i, /name/i]),
    amount: findCol([/^amount$/i, /value/i, /balance/i, /total/i, /amt/i]),
    currency: headers.find((h) => /curr/i.test(h.trim())),
    unit: headers.find((h) => /^unit|scale$/i.test(h.trim())),
  };
}

export function parseCsvText(csvText: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === "\n" || (ch === "\r" && next === "\n")) && !inQuotes) {
      lines.push(current);
      current = "";
      if (ch === "\r") i++;
    } else if (ch === "\r" && !inQuotes) {
      lines.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);

  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  if (nonEmpty.length < 2) {
    return { headers: [], rows: [] };
  }

  const splitRow = (line: string): string[] => {
    const cells: string[] = [];
    let buf = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      const n = line[i + 1];
      if (c === '"') {
        if (quoted && n === '"') {
          buf += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (c === "," && !quoted) {
        cells.push(buf.trim());
        buf = "";
      } else {
        buf += c;
      }
    }
    cells.push(buf.trim());
    return cells;
  };

  const headers = splitRow(nonEmpty[0]).map((h, idx) => h || `Column_${idx + 1}`);
  const rows: Record<string, string>[] = [];

  for (let r = 1; r < nonEmpty.length; r++) {
    const cells = splitRow(nonEmpty[r]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = (cells[idx] ?? "").trim();
    });
    rows.push(rec);
  }

  return { headers, rows };
}

export function extractLinesFromPdfText(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const headers = ["Period", "Statement", "Line Item", "Amount", "Currency", "Unit", "_confidence"];
  const rows: Record<string, string>[] = [];
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 4);

  let activeStatement: StatementKind = "IS";
  let activePeriods: string[] = [];

  const isJunkLine = (line: string): boolean => {
    if (/^(page\s+\d+|\d+\s+of\s+\d+|confidential|table of contents|notes?\s+to\s+(consolidated\s+)?financial\s+statements)$/i.test(line)) {
      return true;
    }
    if (/^\d{1,3}$/.test(line)) return true;
    return false;
  };

  const detectStatementFromLine = (line: string): StatementKind | null => {
    if (/(balance sheet|statement of financial position|assets|liabilities|stockholders'? equity|shareholders'? equity)/i.test(line)) {
      return "BS";
    }
    if (/(cash flow|operating activities|investing activities|financing activities|free cash flow)/i.test(line)) {
      return "CF";
    }
    if (/(income statement|statement of operations|profit and loss|p&l|revenue|gross profit|ebitda|operating income|net income)/i.test(line)) {
      return "IS";
    }
    return null;
  };

  for (const line of rawLines) {
    if (isJunkLine(line)) continue;

    // Detect period header rows like "Line Item 2024 2025" or "FY2023 FY2024 FY2025"
    const periodTokens = Array.from(
      line.matchAll(/\b(20\d{2}-Q[1-4]|Q[1-4]\s*20\d{2}|FY\s*20\d{2}|20\d{2})\b/gi)
    ).map((m) => m[1].replace(/\s+/g, ""));

    const hasNumbers = /[$€£¥₩]?[-(]?\d[\d,.]*\)?%?/.test(line);
    if (periodTokens.length >= 2 && !hasNumbers) {
      activePeriods = periodTokens;
      continue;
    }

    const stmtHint = detectStatementFromLine(line);
    if (stmtHint && !hasNumbers) {
      activeStatement = stmtHint;
      continue;
    }

    // Explicit "Period STMT LineItem Amount" line
    const explicitMatch = line.match(
      /^(20\d{2}-Q[1-4]|FY20\d{2}|20\d{2})\s+(IS|BS|CF)\s+(.+?)\s+([-(]?[$€£¥₩]?\d[\d,.]*\)?%?)$/i
    );
    if (explicitMatch) {
      rows.push({
        Period: explicitMatch[1],
        Statement: explicitMatch[2].toUpperCase(),
        "Line Item": explicitMatch[3].trim(),
        Amount: explicitMatch[4].trim(),
        Currency: "USD",
        Unit: "thousands",
        _confidence: "high",
      });
      continue;
    }

    // Extract numeric tokens from the line
    const numMatches = Array.from(
      line.matchAll(/(?:[$€£¥₩]\s*)?[-(]?\d{1,3}(?:,\d{3})*(?:\.\d+)?\)?%?|\b\d+(?:\.\d+)?%?/g)
    ).map((m) => m[0].trim());

    if (numMatches.length === 0) continue;

    // Strip trailing/embedded numeric tokens to get the line item label
    let label = line;
    for (const tok of numMatches) {
      label = label.replace(tok, " ");
    }
    label = label
      .replace(/\b(20\d{2}-Q[1-4]|FY\s*20\d{2}|20\d{2})\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!label || label.length < 2 || /^[-–—.,:]+$/.test(label)) continue;

    const lineStmt = detectStatementFromLine(label) ?? activeStatement;

    if (activePeriods.length > 1 && numMatches.length > 1) {
      const count = Math.min(activePeriods.length, numMatches.length);
      for (let i = 0; i < count; i++) {
        rows.push({
          Period: activePeriods[i],
          Statement: lineStmt,
          "Line Item": label,
          Amount: numMatches[i],
          Currency: "USD",
          Unit: "thousands",
          _confidence: "medium",
        });
      }
    } else {
      const periodFromLine =
        line.match(/\b(20\d{2}-Q[1-4]|FY\s*20\d{2}|20\d{2})\b/i)?.[1]?.replace(/\s+/g, "") ??
        activePeriods[0] ??
        "Current Period";
      rows.push({
        Period: periodFromLine,
        Statement: lineStmt,
        "Line Item": label,
        Amount: numMatches[numMatches.length - 1],
        Currency: "USD",
        Unit: "thousands",
        _confidence: numMatches.length === 1 ? "medium" : "low",
      });
    }
  }

  return { headers, rows };
}

export function transformMappedRows(params: {
  rawRows: Record<string, unknown>[];
  mapping: ColumnMapping;
  targetCurrency: CurrencyCode;
  targetUnit: UnitScale;
  sourceUnitDefault?: UnitScale;
}): {
  rows: FinancialRow[];
  completenessPct: number;
  mismatches: { rowId: string; rowNumber: number; reason: string }[];
} {
  const { rawRows, mapping, targetCurrency, targetUnit, sourceUnitDefault = "thousands" } = params;
  const rows: FinancialRow[] = [];
  const mismatches: { rowId: string; rowNumber: number; reason: string }[] = [];
  let totalRequiredCells = 0;
  let presentRequiredCells = 0;

  rawRows.forEach((rec, idx) => {
    const rowNumber = idx + 2;
    const id = `row-${rowNumber}`;

    const rawPeriod = mapping.period ? rec[mapping.period] : "";
    const rawStmt = mapping.statement ? rec[mapping.statement] : "";
    const rawItem = mapping.lineItem ? rec[mapping.lineItem] : "";
    const rawAmt = mapping.amount ? rec[mapping.amount] : "";

    totalRequiredCells += 4;
    if (String(rawPeriod ?? "").trim()) presentRequiredCells++;
    if (String(rawStmt ?? "").trim()) presentRequiredCells++;
    if (String(rawItem ?? "").trim()) presentRequiredCells++;
    if (String(rawAmt ?? "").trim()) presentRequiredCells++;

    const { period, asOfDate } = normalizePeriodAndDate(rawPeriod);
    const statement: StatementKind = normalizeStatement(rawStmt) ?? "IS";
    const lineItem = String(rawItem ?? "").trim() || `Unnamed Line ${rowNumber}`;

    const rowCurrencyRaw = mapping.currency ? String(rec[mapping.currency] ?? "").trim().toUpperCase() : "";
    if (rowCurrencyRaw && ["USD", "KRW", "EUR", "GBP"].includes(rowCurrencyRaw) && rowCurrencyRaw !== targetCurrency) {
      mismatches.push({
        rowId: id,
        rowNumber,
        reason: `Row currency "${rowCurrencyRaw}" differs from selected "${targetCurrency}"`,
      });
    }

    const rowUnitRaw = mapping.unit ? String(rec[mapping.unit] ?? "").trim().toLowerCase() : "";
    let detectedRowUnit: UnitScale = sourceUnitDefault;
    if (rowUnitRaw) {
      if (rowUnitRaw.startsWith("mill")) detectedRowUnit = "millions";
      else if (rowUnitRaw.startsWith("thous") || rowUnitRaw === "k") detectedRowUnit = "thousands";
      else if (rowUnitRaw.startsWith("unit") || rowUnitRaw === "1") detectedRowUnit = "units";
      if (detectedRowUnit !== targetUnit) {
        mismatches.push({
          rowId: id,
          rowNumber,
          reason: `Row unit "${detectedRowUnit}" converted to selected "${targetUnit}"`,
        });
      }
    }

    const parsed = parseFinancialNumber(rawAmt);
    const scaleFactor = UNIT_MULTIPLIERS[detectedRowUnit] / UNIT_MULTIPLIERS[targetUnit];
    const scaledAmount = parsed.value !== null ? parsed.value * scaleFactor : Number.NaN;

    const isSubtotal = /\b(total|subtotal|gross profit|ebitda|operating income|net income|ending cash)\b/i.test(
      lineItem
    );
    const lowConfidence = String(rec._confidence ?? "") === "low";

    rows.push({
      id,
      rowNumber,
      period,
      asOfDate,
      statement,
      lineItem,
      amount: scaledAmount,
      rawAmountText: String(rawAmt ?? "").trim(),
      currency: targetCurrency,
      unit: targetUnit,
      isSubtotal,
      lowConfidence,
      confidenceReason: lowConfidence ? "Extracted from PDF line pattern; verify against source PDF" : undefined,
    });
  });

  const completenessPct =
    totalRequiredCells === 0 ? 0 : Math.round((presentRequiredCells / totalRequiredCells) * 100);

  return { rows, completenessPct, mismatches };
}

function matchItem(row: FinancialRow, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(row.lineItem.trim()));
}

export function runValidationAndReconciliation(
  rows: FinancialRow[],
  mismatches: { rowId: string; rowNumber: number; reason: string }[] = []
): ValidationReport {
  if (rows.length === 0) {
    return {
      score: 0,
      formulaExplanation: "Score = weighted sum of passed (100%) and warning (50%) checks out of 100 points.",
      errorsCount: 0,
      warningsCount: 0,
      checks: [],
    };
  }

  const checks: ValidationCheck[] = [];

  const badNums = rows.filter((r) => !Number.isFinite(r.amount));
  checks.push({
    id: "non_numeric_amounts",
    name: "Numeric Amount Integrity",
    status: badNums.length > 0 ? "fail" : "pass",
    detail:
      badNums.length > 0
        ? `${badNums.length} row(s) contain non-numeric or unparseable amounts.`
        : "All rows parsed into finite numbers.",
    formulaNote: "Every non-blank amount cell must parse to a finite IEEE-754 number after stripping symbols/parentheses.",
    offendingRowIds: badNums.map((r) => r.id),
    offendingRowNumbers: badNums.map((r) => r.rowNumber),
    weight: 20,
  });

  const missingPeriodRows = rows.filter((r) => !r.period || r.period === "UNSPECIFIED");
  const seenKeys = new Map<string, FinancialRow[]>();
  for (const r of rows) {
    if (!r.period || r.period === "UNSPECIFIED") continue;
    const key = `${r.statement}::${r.period}::${r.lineItem.toLowerCase()}`;
    const list = seenKeys.get(key) ?? [];
    list.push(r);
    seenKeys.set(key, list);
  }
  const dupRows: FinancialRow[] = [];
  for (const list of seenKeys.values()) {
    if (list.length > 1) dupRows.push(...list.slice(1));
  }
  const periodIssues = [...missingPeriodRows, ...dupRows];
  checks.push({
    id: "periods_check",
    name: "Missing or Duplicate Periods",
    status: missingPeriodRows.length > 0 ? "fail" : dupRows.length > 0 ? "warn" : "pass",
    detail:
      periodIssues.length > 0
        ? `${missingPeriodRows.length} missing period(s), ${dupRows.length} duplicate statement/period/line-item row(s).`
        : "Periods are populated and unique per statement line item.",
    formulaNote: "Checks for empty period labels and duplicate (Statement, Period, Line Item) tuples.",
    offendingRowIds: periodIssues.map((r) => r.id),
    offendingRowNumbers: periodIssues.map((r) => r.rowNumber),
    weight: 15,
  });

  checks.push({
    id: "currency_unit_mismatch",
    name: "Currency & Unit Consistency",
    status: mismatches.length > 0 ? "warn" : "pass",
    detail:
      mismatches.length > 0
        ? `${mismatches.length} row(s) had currency or unit differences normalized to active selection.`
        : "All rows match the active currency and unit scale.",
    formulaNote: "Compares row-level currency/unit tags against workspace currency and unit scale.",
    offendingRowIds: mismatches.map((m) => m.rowId),
    offendingRowNumbers: mismatches.map((m) => m.rowNumber),
    weight: 10,
  });

  const signSuspects = rows.filter((r) => {
    if (!Number.isFinite(r.amount)) return false;
    if (r.statement === "IS" && /^revenue$|^sales$/i.test(r.lineItem.trim()) && r.amount < 0) {
      return true;
    }
    if (r.statement === "IS" && /\b(cogs|cost of goods|expense|opex|tax)\b/i.test(r.lineItem) && r.amount < 0 && !r.isSubtotal) {
      return true;
    }
    return false;
  });
  checks.push({
    id: "sign_consistency",
    name: "Sign Convention Check",
    status: signSuspects.length > 0 ? "warn" : "pass",
    detail:
      signSuspects.length > 0
        ? `${signSuspects.length} line item(s) have unexpected sign conventions; verify whether negative sign is intentional.`
        : "Line item signs align with standard statement conventions.",
    formulaNote: "Flags negative core revenue or negative expense lines where positive magnitude is expected.",
    offendingRowIds: signSuspects.map((r) => r.id),
    offendingRowNumbers: signSuspects.map((r) => r.rowNumber),
    weight: 10,
  });

  const periods = Array.from(new Set(rows.map((r) => r.period).filter((p) => p !== "UNSPECIFIED")));

  const bsImbalancedRows: FinancialRow[] = [];
  for (const p of periods) {
    const pRows = rows.filter((r) => r.period === p && r.statement === "BS" && Number.isFinite(r.amount));
    if (pRows.length === 0) continue;
    const totalAssetsRow = pRows.find((r) => matchItem(r, [/^total assets$/i]));
    const totalAssets = totalAssetsRow
      ? totalAssetsRow.amount
      : pRows
          .filter((r) => matchItem(r, [/cash/i, /receivable/i, /inventory/i, /current assets/i, /property|ppe|fixed assets/i]))
          .reduce((a, b) => a + b.amount, 0);

    const totalLiabRow = pRows.find((r) => matchItem(r, [/^total liabilities$/i]));
    const totalEqRow = pRows.find((r) => matchItem(r, [/^total equity$|^total stockholders/i]));
    const totalLiabEqRow = pRows.find((r) => matchItem(r, [/liabilities and equity|liabilities & equity/i]));

    const rhs = totalLiabEqRow
      ? totalLiabEqRow.amount
      : (totalLiabRow?.amount ?? 0) + (totalEqRow?.amount ?? 0);

    if (totalAssetsRow || totalLiabEqRow || (totalLiabRow && totalEqRow)) {
      if (Math.abs(totalAssets - rhs) > Math.max(0.01, Math.abs(totalAssets) * 0.005)) {
        bsImbalancedRows.push(...pRows);
      }
    }
  }
  checks.push({
    id: "balance_sheet_balance",
    name: "Balance Sheet Reconciliation (Assets = Liabilities + Equity)",
    status: bsImbalancedRows.length > 0 ? "fail" : "pass",
    detail:
      bsImbalancedRows.length > 0
        ? "Balance sheet equation imbalance detected in one or more periods."
        : "Balance sheet reconciles within tolerance across periods.",
    formulaNote: "|Total Assets - (Total Liabilities + Total Equity)| <= max(0.01, 0.5% of Total Assets).",
    offendingRowIds: bsImbalancedRows.map((r) => r.id),
    offendingRowNumbers: bsImbalancedRows.map((r) => r.rowNumber),
    weight: 15,
  });

  const niMismatchRows: FinancialRow[] = [];
  for (const p of periods) {
    const isNet = rows.find(
      (r) => r.period === p && r.statement === "IS" && matchItem(r, [/net income/i]) && Number.isFinite(r.amount)
    );
    const cfNet = rows.find(
      (r) => r.period === p && r.statement === "CF" && matchItem(r, [/net income/i]) && Number.isFinite(r.amount)
    );
    if (isNet && cfNet && Math.abs(isNet.amount - cfNet.amount) > 0.01) {
      niMismatchRows.push(isNet, cfNet);
    }
  }
  checks.push({
    id: "net_income_tie",
    name: "Income Statement Net Income -> Cash Flow Tie",
    status: niMismatchRows.length > 0 ? "fail" : "pass",
    detail:
      niMismatchRows.length > 0
        ? "Net income on Income Statement does not match Net Income line on Cash Flow."
        : "Net income ties cleanly between Income Statement and Cash Flow (where both present).",
    formulaNote: "|IS_Net_Income - CF_Net_Income| <= 0.01 for matching periods.",
    offendingRowIds: niMismatchRows.map((r) => r.id),
    offendingRowNumbers: niMismatchRows.map((r) => r.rowNumber),
    weight: 10,
  });

  const cashMismatchRows: FinancialRow[] = [];
  for (const p of periods) {
    const cfCash = rows.find(
      (r) => r.period === p && r.statement === "CF" && matchItem(r, [/ending cash|cash at end/i]) && Number.isFinite(r.amount)
    );
    const bsCash = rows.find(
      (r) => r.period === p && r.statement === "BS" && matchItem(r, [/^cash( and cash equivalents)?$/i]) && Number.isFinite(r.amount)
    );
    if (cfCash && bsCash && Math.abs(cfCash.amount - bsCash.amount) > 0.01) {
      cashMismatchRows.push(cfCash, bsCash);
    }
  }
  checks.push({
    id: "ending_cash_tie",
    name: "Cash Flow Ending Cash -> Balance Sheet Cash Tie",
    status: cashMismatchRows.length > 0 ? "fail" : "pass",
    detail:
      cashMismatchRows.length > 0
        ? "Ending cash on Cash Flow does not match Balance Sheet cash."
        : "Ending cash ties to Balance Sheet cash (where both present).",
    formulaNote: "|CF_Ending_Cash - BS_Cash| <= 0.01 for matching periods.",
    offendingRowIds: cashMismatchRows.map((r) => r.id),
    offendingRowNumbers: cashMismatchRows.map((r) => r.rowNumber),
    weight: 10,
  });

  const subtotalMismatchRows: FinancialRow[] = [];
  for (const p of periods) {
    const rev = rows.find((r) => r.period === p && r.statement === "IS" && matchItem(r, [/^revenue$/i]));
    const cogs = rows.find((r) => r.period === p && r.statement === "IS" && matchItem(r, [/cogs|cost of goods/i]));
    const gp = rows.find((r) => r.period === p && r.statement === "IS" && matchItem(r, [/gross profit/i]));
    if (rev && cogs && gp && Number.isFinite(rev.amount) && Number.isFinite(cogs.amount) && Number.isFinite(gp.amount)) {
      const expectedGp = rev.amount - Math.abs(cogs.amount);
      if (Math.abs(expectedGp - gp.amount) > Math.max(0.01, Math.abs(expectedGp) * 0.005)) {
        subtotalMismatchRows.push(rev, cogs, gp);
      }
    }
  }
  checks.push({
    id: "subtotal_tie",
    name: "Subtotal & Component Reconciliation",
    status: subtotalMismatchRows.length > 0 ? "warn" : "pass",
    detail:
      subtotalMismatchRows.length > 0
        ? "Gross Profit differs from Revenue minus COGS in one or more periods."
        : "Subtotals reconcile with component line items.",
    formulaNote: "Gross Profit = Revenue - |COGS| within tolerance.",
    offendingRowIds: subtotalMismatchRows.map((r) => r.id),
    offendingRowNumbers: subtotalMismatchRows.map((r) => r.rowNumber),
    weight: 10,
  });

  const totalWeight = checks.reduce((acc, c) => acc + c.weight, 0) || 100;
  const earned = checks.reduce((acc, c) => {
    if (c.status === "pass") return acc + c.weight;
    if (c.status === "warn") return acc + c.weight * 0.5;
    return acc;
  }, 0);

  const score = Math.max(0, Math.min(100, Math.round((earned / totalWeight) * 100)));
  const errorsCount = checks.filter((c) => c.status === "fail").length;
  const warningsCount = checks.filter((c) => c.status === "warn").length;

  return {
    score,
    formulaExplanation:
      "Quality Score = round( (sum(pass * weight) + sum(warn * 0.5 * weight)) / sum(weight) * 100 ). Failed checks score 0.",
    errorsCount,
    warningsCount,
    checks,
  };
}

export function buildTrendAndMetrics(rows: FinancialRow[]): {
  trend: PeriodTrendPoint[];
  metrics: DerivedMetricItem[];
} {
  const orderedPeriods = Array.from(
    new Map(
      rows
        .filter((r) => r.period && r.period !== "UNSPECIFIED")
        .map((r) => [r.period, normalizePeriodAndDate(r.period).sortKey])
    ).entries()
  )
    .sort((a, b) => a[1] - b[1])
    .map(([period]) => period);

  const trend: PeriodTrendPoint[] = orderedPeriods.map((period) => {
    const pRows = rows.filter((r) => r.period === period && Number.isFinite(r.amount));
    const asOfDate = pRows[0]?.asOfDate ?? period;

    const revRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/revenue/i]));
    const cogsRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/cogs|cost of goods/i]));
    const gpRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/gross profit/i]));
    const opexRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/opex|operating expense/i]));
    const daRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/depreciation|amortization|d&a/i]));
    const ebitdaRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/ebitda/i]));
    const niRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/net income/i]));
    const ocfRow = pRows.find((r) => r.statement === "CF" && matchItem(r, [/operating cash/i]));
    const cashRow = pRows.find((r) => r.statement === "BS" && matchItem(r, [/^cash/i]));

    const revenue = revRow?.amount ?? 0;
    const grossProfit = gpRow ? gpRow.amount : revenue - Math.abs(cogsRow?.amount ?? 0);
    const operatingIncome = grossProfit - Math.abs(opexRow?.amount ?? 0);
    const ebitda = ebitdaRow ? ebitdaRow.amount : operatingIncome + Math.abs(daRow?.amount ?? 0);
    const netIncome = niRow?.amount ?? 0;
    const operatingCashFlow = ocfRow?.amount ?? 0;
    const cashBalance = cashRow?.amount ?? 0;

    return {
      period,
      asOfDate,
      revenue,
      grossProfit,
      ebitda,
      netIncome,
      operatingCashFlow,
      cashBalance,
    };
  });

  const latestPeriod = orderedPeriods[orderedPeriods.length - 1] ?? "";
  const prevPeriod = orderedPeriods[orderedPeriods.length - 2] ?? "";
  const latestRows = rows.filter((r) => r.period === latestPeriod && Number.isFinite(r.amount));
  const prevRows = rows.filter((r) => r.period === prevPeriod && Number.isFinite(r.amount));

  const latestPoint = trend[trend.length - 1];
  const prevPoint = trend[trend.length - 2];

  const revGrowth =
    latestPoint && prevPoint && prevPoint.revenue !== 0
      ? `${(((latestPoint.revenue - prevPoint.revenue) / Math.abs(prevPoint.revenue)) * 100).toFixed(1)}%`
      : "—";

  const grossMargin =
    latestPoint && latestPoint.revenue !== 0
      ? `${((latestPoint.grossProfit / latestPoint.revenue) * 100).toFixed(1)}%`
      : "—";

  const ebitdaMargin =
    latestPoint && latestPoint.revenue !== 0
      ? `${((latestPoint.ebitda / latestPoint.revenue) * 100).toFixed(1)}%`
      : "—";

  const netMargin =
    latestPoint && latestPoint.revenue !== 0
      ? `${((latestPoint.netIncome / latestPoint.revenue) * 100).toFixed(1)}%`
      : "—";

  const currAssets = latestRows.find((r) => matchItem(r, [/current assets/i]));
  const currLiab = latestRows.find((r) => matchItem(r, [/current liabilities/i]));
  const currentRatio =
    currAssets && currLiab && currLiab.amount !== 0
      ? `${(currAssets.amount / currLiab.amount).toFixed(2)}x`
      : "—";

  const totalDebt = latestRows.find((r) => matchItem(r, [/total debt|debt/i]));
  const totalEquity = latestRows.find((r) => matchItem(r, [/total equity|equity/i]));
  const debtToEquity =
    totalDebt && totalEquity && totalEquity.amount !== 0
      ? `${(totalDebt.amount / totalEquity.amount).toFixed(2)}x`
      : "—";

  const workingCapital =
    currAssets && currLiab
      ? `${(currAssets.amount - currLiab.amount).toLocaleString(undefined, { maximumFractionDigits: 1 })}`
      : "—";

  const capex = latestRows.find((r) => r.statement === "CF" && matchItem(r, [/capex|capital expenditure/i]));
  const fcf = latestPoint
    ? `${(latestPoint.operatingCashFlow - Math.abs(capex?.amount ?? 0)).toLocaleString(undefined, { maximumFractionDigits: 1 })}`
    : "—";

  const metrics: DerivedMetricItem[] = [
    {
      id: "rev_growth",
      label: "Revenue Growth (Period-over-Period)",
      valueText: revGrowth,
      formula: "(Revenue_t - Revenue_{t-1}) / |Revenue_{t-1}|",
      sourceRowIds: [
        ...latestRows.filter((r) => matchItem(r, [/revenue/i])).map((r) => r.id),
        ...prevRows.filter((r) => matchItem(r, [/revenue/i])).map((r) => r.id),
      ],
      sourceSummary: prevPeriod ? `${prevPeriod} -> ${latestPeriod}` : "Requires at least 2 periods",
    },
    {
      id: "gross_margin",
      label: "Gross Margin",
      valueText: grossMargin,
      formula: "Gross Profit / Revenue",
      sourceRowIds: latestRows.filter((r) => matchItem(r, [/gross profit|revenue/i])).map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "ebitda_margin",
      label: "EBITDA Margin",
      valueText: ebitdaMargin,
      formula: "EBITDA / Revenue",
      sourceRowIds: latestRows.filter((r) => matchItem(r, [/ebitda|revenue/i])).map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "net_margin",
      label: "Net Profit Margin",
      valueText: netMargin,
      formula: "Net Income / Revenue",
      sourceRowIds: latestRows.filter((r) => matchItem(r, [/net income|revenue/i])).map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "current_ratio",
      label: "Current Ratio",
      valueText: currentRatio,
      formula: "Current Assets / Current Liabilities",
      sourceRowIds: [currAssets?.id, currLiab?.id].filter(Boolean) as string[],
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "debt_to_equity",
      label: "Debt / Equity",
      valueText: debtToEquity,
      formula: "Total Debt / Total Equity",
      sourceRowIds: [totalDebt?.id, totalEquity?.id].filter(Boolean) as string[],
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "working_capital",
      label: "Working Capital",
      valueText: workingCapital,
      formula: "Current Assets - Current Liabilities",
      sourceRowIds: [currAssets?.id, currLiab?.id].filter(Boolean) as string[],
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "free_cash_flow",
      label: "Free Cash Flow",
      valueText: fcf,
      formula: "Operating Cash Flow - |CapEx|",
      sourceRowIds: latestRows
        .filter((r) => r.statement === "CF" && matchItem(r, [/operating cash|capex/i]))
        .map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
  ];

  return { trend, metrics };
}

export function createDemoDataset(): SavedDatasetRecord {
  const rawDemo: Array<[string, StatementKind, string, number, boolean?]> = [
    ["2024-Q1", "IS", "Revenue", 1250],
    ["2024-Q1", "IS", "COGS", 450],
    ["2024-Q1", "IS", "Gross Profit", 800, true],
    ["2024-Q1", "IS", "OpEx", 420],
    ["2024-Q1", "IS", "EBITDA", 440, true],
    ["2024-Q1", "IS", "Net Income", 260, true],
    ["2024-Q1", "BS", "Cash", 620],
    ["2024-Q1", "BS", "Current Assets", 1480],
    ["2024-Q1", "BS", "Current Liabilities", 640],
    ["2024-Q1", "BS", "Total Assets", 3100, true],
    ["2024-Q1", "BS", "Debt", 700],
    ["2024-Q1", "BS", "Total Equity", 1950, true],
    ["2024-Q1", "CF", "Net Income", 260],
    ["2024-Q1", "CF", "Operating Cash Flow", 330, true],
    ["2024-Q1", "CF", "CapEx", -90],
    ["2024-Q1", "CF", "Ending Cash", 620, true],

    ["2024-Q2", "IS", "Revenue", 1380],
    ["2024-Q2", "IS", "COGS", 483],
    ["2024-Q2", "IS", "Gross Profit", 897, true],
    ["2024-Q2", "IS", "OpEx", 445],
    ["2024-Q2", "IS", "EBITDA", 515, true],
    ["2024-Q2", "IS", "Net Income", 312, true],
    ["2024-Q2", "BS", "Cash", 765],
    ["2024-Q2", "BS", "Current Assets", 1650],
    ["2024-Q2", "BS", "Current Liabilities", 680],
    ["2024-Q2", "BS", "Total Assets", 3340, true],
    ["2024-Q2", "BS", "Debt", 680],
    ["2024-Q2", "BS", "Total Equity", 2160, true],
    ["2024-Q2", "CF", "Net Income", 312],
    ["2024-Q2", "CF", "Operating Cash Flow", 390, true],
    ["2024-Q2", "CF", "CapEx", -105],
    ["2024-Q2", "CF", "Ending Cash", 765, true],

    ["2024-Q3", "IS", "Revenue", 1510],
    ["2024-Q3", "IS", "COGS", 513.4],
    ["2024-Q3", "IS", "Gross Profit", 996.6, true],
    ["2024-Q3", "IS", "OpEx", 470],
    ["2024-Q3", "IS", "EBITDA", 590, true],
    ["2024-Q3", "IS", "Net Income", 368, true],
    ["2024-Q3", "BS", "Cash", 940],
    ["2024-Q3", "BS", "Current Assets", 1840],
    ["2024-Q3", "BS", "Current Liabilities", 710],
    ["2024-Q3", "BS", "Total Assets", 3610, true],
    ["2024-Q3", "BS", "Debt", 650],
    ["2024-Q3", "BS", "Total Equity", 2390, true],
    ["2024-Q3", "CF", "Net Income", 368],
    ["2024-Q3", "CF", "Operating Cash Flow", 455, true],
    ["2024-Q3", "CF", "CapEx", -115],
    ["2024-Q3", "CF", "Ending Cash", 940, true],

    ["2024-Q4", "IS", "Revenue", 1660],
    ["2024-Q4", "IS", "COGS", 547.8],
    ["2024-Q4", "IS", "Gross Profit", 1112.2, true],
    ["2024-Q4", "IS", "OpEx", 495],
    ["2024-Q4", "IS", "EBITDA", 685, true],
    ["2024-Q4", "IS", "Net Income", 435, true],
    ["2024-Q4", "BS", "Cash", 1160],
    ["2024-Q4", "BS", "Current Assets", 2060],
    ["2024-Q4", "BS", "Current Liabilities", 740],
    ["2024-Q4", "BS", "Total Assets", 3920, true],
    ["2024-Q4", "BS", "Debt", 620],
    ["2024-Q4", "BS", "Total Equity", 2680, true],
    ["2024-Q4", "CF", "Net Income", 435],
    ["2024-Q4", "CF", "Operating Cash Flow", 520, true],
    ["2024-Q4", "CF", "CapEx", -120],
    ["2024-Q4", "CF", "Ending Cash", 1160, true],
  ];

  const rows: FinancialRow[] = rawDemo.map(([rawPeriod, statement, lineItem, amount, isSubtotal], idx) => {
    const { period, asOfDate } = normalizePeriodAndDate(rawPeriod);
    return {
      id: `demo-row-${idx + 1}`,
      rowNumber: idx + 2,
      period,
      asOfDate,
      statement,
      lineItem,
      amount,
      rawAmountText: String(amount),
      currency: "USD",
      unit: "thousands",
      isSubtotal: Boolean(isSubtotal),
    };
  });

  const validation = runValidationAndReconciliation(rows, []);
  return {
    id: "demo-orbistone-fy2024",
    name: "Orbistone Sample Quarterly Statements (FY2024)",
    sourceKind: "demo",
    currency: "USD",
    unit: "thousands",
    periods: ["2024-Q1", "2024-Q2", "2024-Q3", "2024-Q4"],
    rowCount: rows.length,
    qualityScore: validation.score,
    isVerified: validation.errorsCount === 0 && validation.score >= 80,
    savedAt: "2026-12-06T00:00:00.000Z",
    storageMode: "localStorage",
    rows,
  };
}


export type IndustryKind = "Retail" | "Restaurant & Hospitality" | "Real Estate" | "Corporate & SaaS";

export interface SheetClassification {
  rawName: string;
  smartTitle: string;
  targetRoute: string;
  targetLabel: string;
  detectedIndustry: IndustryKind;
  summary: string;
  rowCount: number;
}

export interface CostInsightItem {
  lineItem: string;
  totalAmount: number;
  pctOfRevenue: number;
  growthPct: number | null;
  recommendation: "Reduce / Audit" | "Monitor" | "Reinvest / Scale";
  rationale: string;
}

export interface DatasetIntelligence {
  industry: IndustryKind;
  totalRevenue: number;
  totalExpenses: number;
  netOperatingIncome: number;
  operatingMarginPct: number;
  topCostDriver: CostInsightItem | null;
  fastestGrowingCost: CostInsightItem | null;
  costInsights: CostInsightItem[];
  reinvestmentAreas: string[];
  availableModules: {
    id: string;
    label: string;
    href: string;
    available: boolean;
    reason: string;
  }[];
}

export function detectIndustryFromRows(rows: FinancialRow[], fileName = ""): IndustryKind {
  const blob = (fileName + " " + rows.map((r) => r.lineItem).join(" ")).toLowerCase();
  if (/(food cost|beverage|kitchen|dining|pos|covers|table|restaurant|cafe|menu|prime cost|bar)/.test(blob)) {
    return "Restaurant & Hospitality";
  }
  if (/(rent roll|noi|net operating income|occupancy|cap rate|tenant|property|cam|nnn|lease|mortgage|real estate|hoa)/.test(blob)) {
    return "Real Estate";
  }
  if (/(merchandise|sku|shrinkage|store|same.?store|retail|inventory|ecommerce|fulfillment|returns|basket)/.test(blob)) {
    return "Retail";
  }
  return "Corporate & SaaS";
}

export function inferStatementFromLineItem(lineItem: string): StatementKind {
  const s = lineItem.toLowerCase();
  if (/(cash flow|operating cash|investing|financing|capex|capital expenditure|free cash|fcf|depreciation & amortization)/.test(s)) {
    return "CF";
  }
  if (/(cash and cash|accounts receivable|inventory|total assets|total liabilities|equity|debt|payable|retained earnings|property, plant|real estate value|mortgage balance)/.test(s)) {
    return "BS";
  }
  return "IS";
}

export function classifyWorkbookSheet(
  rawName: string,
  headers: string[],
  rawRows: Record<string, unknown>[],
  fileName = ""
): SheetClassification {
  const sampleText = (
    rawName + " " + headers.join(" ") + " " +
    rawRows.slice(0, 40).map((r) => Object.values(r).join(" ")).join(" ")
  ).toLowerCase();

  const detectedIndustry: IndustryKind =
    /(food|beverage|restaurant|menu|pos|covers)/.test(sampleText) ? "Restaurant & Hospitality" :
    /(rent|noi|occupancy|tenant|property|lease|real estate)/.test(sampleText) ? "Real Estate" :
    /(sku|retail|store|merchandise|shrinkage)/.test(sampleText) ? "Retail" :
    detectIndustryFromRows([], fileName);

  if (/(budget|variance|actual vs|plan|department|opex|expense breakdown|cost center)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Budgeting & Cost Control Schedule",
      targetRoute: "/corporate-finance/budgeting",
      targetLabel: "Open Budgeting",
      detectedIndustry,
      summary: "Contains departmental or line-item expense and variance figures ready for budget optimization.",
      rowCount: rawRows.length,
    };
  }
  if (/(forecast|projection|2027|2028|2029|estimate|scenario|guidance)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Financial Forecast & Projections",
      targetRoute: "/corporate-finance/financial-forecasting",
      targetLabel: "Open Forecasting",
      detectedIndustry,
      summary: "Forward-looking revenue, margin, and growth assumptions detected.",
      rowCount: rawRows.length,
    };
  }
  if (/(cash flow|operating cash|runway|burn|working capital|fcf|capex)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Cash Flow & Runway Statement",
      targetRoute: "/corporate-finance/cash-flow-planning",
      targetLabel: "Open Cash Flow",
      detectedIndustry,
      summary: "Tracks operating cash inflows, outflows, CapEx, and liquidity runway.",
      rowCount: rawRows.length,
    };
  }
  if (/(balance sheet|assets|liabilities|equity|debt|receivable|payable)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Balance Sheet & Capital Structure",
      targetRoute: "/corporate-finance/financial-statements",
      targetLabel: "Open Statements",
      detectedIndustry,
      summary: "Assets, liabilities, working capital, and equity balances.",
      rowCount: rawRows.length,
    };
  }
  return {
    rawName,
    smartTitle: `${detectedIndustry} P&L & Profitability`,
    targetRoute: "/corporate-finance/profitability-analysis",
    targetLabel: "Open Profitability",
    detectedIndustry,
    summary: "Revenue, direct costs, operating expenses, and net margin performance.",
    rowCount: rawRows.length,
  };
}

function excelSerialToPeriodLabel(raw: string): string {
  const trimmed = raw.trim();
  if (!/^\d{5}(\.0+)?$/.test(trimmed)) return trimmed;
  const serial = Math.floor(Number(trimmed));
  if (serial < 36526 || serial > 62090) return trimmed; // 2000-01-01 to 2069-12-31
  const utcMs = Date.UTC(1899, 11, 30) + serial * 86400000;
  const d = new Date(utcMs);
  if (Number.isNaN(d.getTime())) return trimmed;
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function normalizeMessyMatrixToRows(
  matrix: unknown[][],
  sheetName: string,
  defaultCurrency: CurrencyCode = "USD",
  defaultUnit: UnitScale = "thousands"
): { headers: string[]; rows: Record<string, string>[] } {
  const nonEmptyRows = matrix
    .map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? "").trim()) : []))
    .filter((r) => r.some((cell) => cell.length > 0));

  if (nonEmptyRows.length < 2) {
    return { headers: [], rows: [] };
  }

  const periodColPattern =
    /^(20\d{2}[-/]?Q[1-4]|Q[1-4]\s*20\d{2}|FY\s*\d{2,4}|20\d{2}[-/]\d{1,2}(?:[-/]\d{1,2})?|20\d{2}[AEFP]?|Year\s*\d+|Y\d+|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i;

  let headerIdx = 0;
  let bestScore = -1;
  const scanLimit = Math.min(25, nonEmptyRows.length - 1);

  for (let i = 0; i < scanLimit; i++) {
    const normalizedCells = nonEmptyRows[i].map(excelSerialToPeriodLabel).filter(Boolean);
    if (normalizedCells.length < 2) continue;
    const periodHits = normalizedCells.filter((c) => periodColPattern.test(c)).length;
    const keywordHits = normalizedCells.filter((c) =>
      /^(period|line.?item|account|description|statement|amount|value|total|balance|actual|budget|category|item|metric)$/i.test(c)
    ).length;
    const score = periodHits * 4 + keywordHits * 3 + (normalizedCells.length >= 3 ? 1 : 0);
    if (score > bestScore && (periodHits >= 2 || keywordHits >= 2)) {
      bestScore = score;
      headerIdx = i;
    }
  }

  if (bestScore < 0) {
    for (let i = 0; i < scanLimit; i++) {
      const filled = nonEmptyRows[i].filter(Boolean);
      if (filled.length >= 3) {
        headerIdx = i;
        break;
      }
    }
  }

  const rawHeaders = nonEmptyRows[headerIdx].map(excelSerialToPeriodLabel);
  const validColIndices: number[] = [];
  rawHeaders.forEach((h, cIdx) => {
    const hasHeader = h.length > 0;
    const hasData = nonEmptyRows.slice(headerIdx + 1).some((r) => (r[cIdx] ?? "").length > 0);
    if (hasHeader || hasData) validColIndices.push(cIdx);
  });

  const cleanHeaders = validColIndices.map((cIdx, idx) => rawHeaders[cIdx] || `Column_${idx + 1}`);
  const dataRows = nonEmptyRows.slice(headerIdx + 1);

  const periodCols = cleanHeaders
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => periodColPattern.test(h.trim()));

  const hasExplicitAmountCol = cleanHeaders.some((h) => /^(amount|value|total|balance|actual|budget)$/i.test(h.trim()));

  if (periodCols.length >= 2 && !hasExplicitAmountCol) {
    let itemColIdx = cleanHeaders.findIndex((h) =>
      /(line.?item|account|description|item|category|metric|department|name)/i.test(h)
    );
    if (itemColIdx === -1) {
      // Pick the non-period column with the highest count of text labels
      let bestTextCol = 0;
      let bestTextCount = -1;
      cleanHeaders.forEach((h, idx) => {
        if (periodColPattern.test(h.trim())) return;
        const textCount = dataRows.filter((r) => {
          const val = (r[validColIndices[idx]] ?? "").trim();
          return val.length > 1 && parseFinancialNumber(val).value === null;
        }).length;
        if (textCount > bestTextCount) {
          bestTextCount = textCount;
          bestTextCol = idx;
        }
      });
      itemColIdx = bestTextCol;
    }
    const stmtColIdx = cleanHeaders.findIndex((h) => /^(statement|stmt|type)$/i.test(h.trim()));
    let activeSectionStmt = inferStatementType(sheetName, sheetName);

    const unpivoted: Record<string, string>[] = [];
    for (const r of dataRows) {
      const lineItem = (r[validColIndices[itemColIdx]] ?? "").trim();
      if (!lineItem) continue;

      const numericValues = periodCols.map(({ i }) => parseFinancialNumber((r[validColIndices[i]] ?? "").trim()).value);
      const hasAnyNumber = numericValues.some((v) => v !== null);

      if (!hasAnyNumber) {
        if (/income statement|statement of operations|profit and loss|p&l/i.test(lineItem)) {
          activeSectionStmt = "IS";
        } else if (/balance sheet|financial position/i.test(lineItem)) {
          activeSectionStmt = "BS";
        } else if (/cash flow/i.test(lineItem)) {
          activeSectionStmt = "CF";
        }
        continue;
      }

      const explicitStmt = stmtColIdx >= 0 ? (r[validColIndices[stmtColIdx]] ?? "").trim() : "";
      const stmt = explicitStmt || inferStatementType(lineItem, sheetName) || activeSectionStmt;

      for (let pIdx = 0; pIdx < periodCols.length; pIdx++) {
        const { h: periodHeader, i: colIdx } = periodCols[pIdx];
        const rawVal = (r[validColIndices[colIdx]] ?? "").trim();
        if (!rawVal || rawVal === "-" || rawVal === "—") continue;
        if (numericValues[pIdx] === null) continue;
        unpivoted.push({
          Period: periodHeader,
          Statement: stmt,
          "Line Item": lineItem,
          Amount: rawVal,
          Currency: defaultCurrency,
          Unit: defaultUnit,
        });
      }
    }

    if (unpivoted.length > 0) {
      return {
        headers: ["Period", "Statement", "Line Item", "Amount", "Currency", "Unit"],
        rows: unpivoted,
      };
    }
  }

  const flatRows: Record<string, string>[] = [];
  for (const r of dataRows) {
    const obj: Record<string, string> = {};
    let nonEmptyCount = 0;
    cleanHeaders.forEach((h, idx) => {
      const val = (r[validColIndices[idx]] ?? "").trim();
      if (val) nonEmptyCount++;
      obj[h] = val;
    });
    if (nonEmptyCount >= 2) flatRows.push(obj);
  }

  return { headers: cleanHeaders, rows: flatRows };
}

export function autoDetectMapping(headers: string[]): ColumnMapping {
  const findCol = (patterns: RegExp[]) =>
    headers.find((h) => patterns.some((p) => p.test(h.trim()))) ?? headers[0] ?? "";

  return {
    period: findCol([/^period$/i, /fiscal/i, /quarter/i, /date/i, /year/i]),
    statement: findCol([/^statement$/i, /stmt/i, /type/i, /fs_type/i]),
    lineItem: findCol([/line.?item/i, /account/i, /metric/i, /description/i, /item/i, /name/i]),
    amount: findCol([/^amount$/i, /value/i, /balance/i, /total/i, /amt/i]),
    currency: headers.find((h) => /curr/i.test(h.trim())),
    unit: headers.find((h) => /^unit|scale$/i.test(h.trim())),
  };
}

export function parseCsvText(csvText: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((ch === "\n" || (ch === "\r" && next === "\n")) && !inQuotes) {
      lines.push(current);
      current = "";
      if (ch === "\r") i++;
    } else if (ch === "\r" && !inQuotes) {
      lines.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0) lines.push(current);

  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  if (nonEmpty.length < 2) {
    return { headers: [], rows: [] };
  }

  const splitRow = (line: string): string[] => {
    const cells: string[] = [];
    let buf = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      const n = line[i + 1];
      if (c === '"') {
        if (quoted && n === '"') {
          buf += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (c === "," && !quoted) {
        cells.push(buf.trim());
        buf = "";
      } else {
        buf += c;
      }
    }
    cells.push(buf.trim());
    return cells;
  };

  const headers = splitRow(nonEmpty[0]).map((h, idx) => h || `Column_${idx + 1}`);
  const rows: Record<string, string>[] = [];

  for (let r = 1; r < nonEmpty.length; r++) {
    const cells = splitRow(nonEmpty[r]);
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = (cells[idx] ?? "").trim();
    });
    rows.push(rec);
  }

  return { headers, rows };
}

export function extractLinesFromPdfText(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const headers = ["Period", "Statement", "Line Item", "Amount", "Currency", "Unit", "_confidence"];
  const rows: Record<string, string>[] = [];
  const rawLines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length >= 4);

  let activeStatement: StatementKind = "IS";
  let activePeriods: string[] = [];

  const isJunkLine = (line: string): boolean => {
    if (/^(page\s+\d+|\d+\s+of\s+\d+|confidential|table of contents|notes?\s+to\s+(consolidated\s+)?financial\s+statements)$/i.test(line)) {
      return true;
    }
    if (/^\d{1,3}$/.test(line)) return true;
    return false;
  };

  const detectStatementFromLine = (line: string): StatementKind | null => {
    if (/(balance sheet|statement of financial position|assets|liabilities|stockholders'? equity|shareholders'? equity)/i.test(line)) {
      return "BS";
    }
    if (/(cash flow|operating activities|investing activities|financing activities|free cash flow)/i.test(line)) {
      return "CF";
    }
    if (/(income statement|statement of operations|profit and loss|p&l|revenue|gross profit|ebitda|operating income|net income)/i.test(line)) {
      return "IS";
    }
    return null;
  };

  for (const line of rawLines) {
    if (isJunkLine(line)) continue;

    // Detect period header rows like "Line Item 2024 2025" or "FY2023 FY2024 FY2025"
    const periodTokens = Array.from(
      line.matchAll(/\b(20\d{2}-Q[1-4]|Q[1-4]\s*20\d{2}|FY\s*20\d{2}|20\d{2})\b/gi)
    ).map((m) => m[1].replace(/\s+/g, ""));

    const hasNumbers = /[$€£¥₩]?[-(]?\d[\d,.]*\)?%?/.test(line);
    if (periodTokens.length >= 2 && !hasNumbers) {
      activePeriods = periodTokens;
      continue;
    }

    const stmtHint = detectStatementFromLine(line);
    if (stmtHint && !hasNumbers) {
      activeStatement = stmtHint;
      continue;
    }

    // Explicit "Period STMT LineItem Amount" line
    const explicitMatch = line.match(
      /^(20\d{2}-Q[1-4]|FY20\d{2}|20\d{2})\s+(IS|BS|CF)\s+(.+?)\s+([-(]?[$€£¥₩]?\d[\d,.]*\)?%?)$/i
    );
    if (explicitMatch) {
      rows.push({
        Period: explicitMatch[1],
        Statement: explicitMatch[2].toUpperCase(),
        "Line Item": explicitMatch[3].trim(),
        Amount: explicitMatch[4].trim(),
        Currency: "USD",
        Unit: "thousands",
        _confidence: "high",
      });
      continue;
    }

    // Extract numeric tokens from the line
    const numMatches = Array.from(
      line.matchAll(/(?:[$€£¥₩]\s*)?[-(]?\d{1,3}(?:,\d{3})*(?:\.\d+)?\)?%?|\b\d+(?:\.\d+)?%?/g)
    ).map((m) => m[0].trim());

    if (numMatches.length === 0) continue;

    // Strip trailing/embedded numeric tokens to get the line item label
    let label = line;
    for (const tok of numMatches) {
      label = label.replace(tok, " ");
    }
    label = label
      .replace(/\b(20\d{2}-Q[1-4]|FY\s*20\d{2}|20\d{2})\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!label || label.length < 2 || /^[-–—.,:]+$/.test(label)) continue;

    const lineStmt = detectStatementFromLine(label) ?? activeStatement;

    if (activePeriods.length > 1 && numMatches.length > 1) {
      const count = Math.min(activePeriods.length, numMatches.length);
      for (let i = 0; i < count; i++) {
        rows.push({
          Period: activePeriods[i],
          Statement: lineStmt,
          "Line Item": label,
          Amount: numMatches[i],
          Currency: "USD",
          Unit: "thousands",
          _confidence: "medium",
        });
      }
    } else {
      const periodFromLine =
        line.match(/\b(20\d{2}-Q[1-4]|FY\s*20\d{2}|20\d{2})\b/i)?.[1]?.replace(/\s+/g, "") ??
        activePeriods[0] ??
        "Current Period";
      rows.push({
        Period: periodFromLine,
        Statement: lineStmt,
        "Line Item": label,
        Amount: numMatches[numMatches.length - 1],
        Currency: "USD",
        Unit: "thousands",
        _confidence: numMatches.length === 1 ? "medium" : "low",
      });
    }
  }

  return { headers, rows };
}

export function transformMappedRows(params: {
  rawRows: Record<string, unknown>[];
  mapping: ColumnMapping;
  targetCurrency: CurrencyCode;
  targetUnit: UnitScale;
  sourceUnitDefault?: UnitScale;
}): {
  rows: FinancialRow[];
  completenessPct: number;
  mismatches: { rowId: string; rowNumber: number; reason: string }[];
} {
  const { rawRows, mapping, targetCurrency, targetUnit, sourceUnitDefault = "thousands" } = params;
  const rows: FinancialRow[] = [];
  const mismatches: { rowId: string; rowNumber: number; reason: string }[] = [];
  let totalRequiredCells = 0;
  let presentRequiredCells = 0;

  rawRows.forEach((rec, idx) => {
    const rowNumber = idx + 2;
    const id = `row-${rowNumber}`;

    const rawPeriod = mapping.period ? rec[mapping.period] : "";
    const rawStmt = mapping.statement ? rec[mapping.statement] : "";
    const rawItem = mapping.lineItem ? rec[mapping.lineItem] : "";
    const rawAmt = mapping.amount ? rec[mapping.amount] : "";

    totalRequiredCells += 4;
    if (String(rawPeriod ?? "").trim()) presentRequiredCells++;
    if (String(rawStmt ?? "").trim()) presentRequiredCells++;
    if (String(rawItem ?? "").trim()) presentRequiredCells++;
    if (String(rawAmt ?? "").trim()) presentRequiredCells++;

    const { period, asOfDate } = normalizePeriodAndDate(rawPeriod);
    const statement: StatementKind = normalizeStatement(rawStmt) ?? "IS";
    const lineItem = String(rawItem ?? "").trim() || `Unnamed Line ${rowNumber}`;

    const rowCurrencyRaw = mapping.currency ? String(rec[mapping.currency] ?? "").trim().toUpperCase() : "";
    if (rowCurrencyRaw && ["USD", "KRW", "EUR", "GBP"].includes(rowCurrencyRaw) && rowCurrencyRaw !== targetCurrency) {
      mismatches.push({
        rowId: id,
        rowNumber,
        reason: `Row currency "${rowCurrencyRaw}" differs from selected "${targetCurrency}"`,
      });
    }

    const rowUnitRaw = mapping.unit ? String(rec[mapping.unit] ?? "").trim().toLowerCase() : "";
    let detectedRowUnit: UnitScale = sourceUnitDefault;
    if (rowUnitRaw) {
      if (rowUnitRaw.startsWith("mill")) detectedRowUnit = "millions";
      else if (rowUnitRaw.startsWith("thous") || rowUnitRaw === "k") detectedRowUnit = "thousands";
      else if (rowUnitRaw.startsWith("unit") || rowUnitRaw === "1") detectedRowUnit = "units";
      if (detectedRowUnit !== targetUnit) {
        mismatches.push({
          rowId: id,
          rowNumber,
          reason: `Row unit "${detectedRowUnit}" converted to selected "${targetUnit}"`,
        });
      }
    }

    const parsed = parseFinancialNumber(rawAmt);
    const scaleFactor = UNIT_MULTIPLIERS[detectedRowUnit] / UNIT_MULTIPLIERS[targetUnit];
    const scaledAmount = parsed.value !== null ? parsed.value * scaleFactor : Number.NaN;

    const isSubtotal = /\b(total|subtotal|gross profit|ebitda|operating income|net income|ending cash)\b/i.test(
      lineItem
    );
    const lowConfidence = String(rec._confidence ?? "") === "low";

    rows.push({
      id,
      rowNumber,
      period,
      asOfDate,
      statement,
      lineItem,
      amount: scaledAmount,
      rawAmountText: String(rawAmt ?? "").trim(),
      currency: targetCurrency,
      unit: targetUnit,
      isSubtotal,
      lowConfidence,
      confidenceReason: lowConfidence ? "Extracted from PDF line pattern; verify against source PDF" : undefined,
    });
  });

  const completenessPct =
    totalRequiredCells === 0 ? 0 : Math.round((presentRequiredCells / totalRequiredCells) * 100);

  return { rows, completenessPct, mismatches };
}

function matchItem(row: FinancialRow, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(row.lineItem.trim()));
}

export function runValidationAndReconciliation(
  rows: FinancialRow[],
  mismatches: { rowId: string; rowNumber: number; reason: string }[] = []
): ValidationReport {
  if (rows.length === 0) {
    return {
      score: 0,
      formulaExplanation: "Score = weighted sum of passed (100%) and warning (50%) checks out of 100 points.",
      errorsCount: 0,
      warningsCount: 0,
      checks: [],
    };
  }

  const checks: ValidationCheck[] = [];

  const badNums = rows.filter((r) => !Number.isFinite(r.amount));
  checks.push({
    id: "non_numeric_amounts",
    name: "Numeric Amount Integrity",
    status: badNums.length > 0 ? "fail" : "pass",
    detail:
      badNums.length > 0
        ? `${badNums.length} row(s) contain non-numeric or unparseable amounts.`
        : "All rows parsed into finite numbers.",
    formulaNote: "Every non-blank amount cell must parse to a finite IEEE-754 number after stripping symbols/parentheses.",
    offendingRowIds: badNums.map((r) => r.id),
    offendingRowNumbers: badNums.map((r) => r.rowNumber),
    weight: 20,
  });

  const missingPeriodRows = rows.filter((r) => !r.period || r.period === "UNSPECIFIED");
  const seenKeys = new Map<string, FinancialRow[]>();
  for (const r of rows) {
    if (!r.period || r.period === "UNSPECIFIED") continue;
    const key = `${r.statement}::${r.period}::${r.lineItem.toLowerCase()}`;
    const list = seenKeys.get(key) ?? [];
    list.push(r);
    seenKeys.set(key, list);
  }
  const dupRows: FinancialRow[] = [];
  for (const list of seenKeys.values()) {
    if (list.length > 1) dupRows.push(...list.slice(1));
  }
  const periodIssues = [...missingPeriodRows, ...dupRows];
  checks.push({
    id: "periods_check",
    name: "Missing or Duplicate Periods",
    status: missingPeriodRows.length > 0 ? "fail" : dupRows.length > 0 ? "warn" : "pass",
    detail:
      periodIssues.length > 0
        ? `${missingPeriodRows.length} missing period(s), ${dupRows.length} duplicate statement/period/line-item row(s).`
        : "Periods are populated and unique per statement line item.",
    formulaNote: "Checks for empty period labels and duplicate (Statement, Period, Line Item) tuples.",
    offendingRowIds: periodIssues.map((r) => r.id),
    offendingRowNumbers: periodIssues.map((r) => r.rowNumber),
    weight: 15,
  });

  checks.push({
    id: "currency_unit_mismatch",
    name: "Currency & Unit Consistency",
    status: mismatches.length > 0 ? "warn" : "pass",
    detail:
      mismatches.length > 0
        ? `${mismatches.length} row(s) had currency or unit differences normalized to active selection.`
        : "All rows match the active currency and unit scale.",
    formulaNote: "Compares row-level currency/unit tags against workspace currency and unit scale.",
    offendingRowIds: mismatches.map((m) => m.rowId),
    offendingRowNumbers: mismatches.map((m) => m.rowNumber),
    weight: 10,
  });

  const signSuspects = rows.filter((r) => {
    if (!Number.isFinite(r.amount)) return false;
    if (r.statement === "IS" && /^revenue$|^sales$/i.test(r.lineItem.trim()) && r.amount < 0) {
      return true;
    }
    if (r.statement === "IS" && /\b(cogs|cost of goods|expense|opex|tax)\b/i.test(r.lineItem) && r.amount < 0 && !r.isSubtotal) {
      return true;
    }
    return false;
  });
  checks.push({
    id: "sign_consistency",
    name: "Sign Convention Check",
    status: signSuspects.length > 0 ? "warn" : "pass",
    detail:
      signSuspects.length > 0
        ? `${signSuspects.length} line item(s) have unexpected sign conventions; verify whether negative sign is intentional.`
        : "Line item signs align with standard statement conventions.",
    formulaNote: "Flags negative core revenue or negative expense lines where positive magnitude is expected.",
    offendingRowIds: signSuspects.map((r) => r.id),
    offendingRowNumbers: signSuspects.map((r) => r.rowNumber),
    weight: 10,
  });

  const periods = Array.from(new Set(rows.map((r) => r.period).filter((p) => p !== "UNSPECIFIED")));

  const bsImbalancedRows: FinancialRow[] = [];
  for (const p of periods) {
    const pRows = rows.filter((r) => r.period === p && r.statement === "BS" && Number.isFinite(r.amount));
    if (pRows.length === 0) continue;
    const totalAssetsRow = pRows.find((r) => matchItem(r, [/^total assets$/i]));
    const totalAssets = totalAssetsRow
      ? totalAssetsRow.amount
      : pRows
          .filter((r) => matchItem(r, [/cash/i, /receivable/i, /inventory/i, /current assets/i, /property|ppe|fixed assets/i]))
          .reduce((a, b) => a + b.amount, 0);

    const totalLiabRow = pRows.find((r) => matchItem(r, [/^total liabilities$/i]));
    const totalEqRow = pRows.find((r) => matchItem(r, [/^total equity$|^total stockholders/i]));
    const totalLiabEqRow = pRows.find((r) => matchItem(r, [/liabilities and equity|liabilities & equity/i]));

    const rhs = totalLiabEqRow
      ? totalLiabEqRow.amount
      : (totalLiabRow?.amount ?? 0) + (totalEqRow?.amount ?? 0);

    if (totalAssetsRow || totalLiabEqRow || (totalLiabRow && totalEqRow)) {
      if (Math.abs(totalAssets - rhs) > Math.max(0.01, Math.abs(totalAssets) * 0.005)) {
        bsImbalancedRows.push(...pRows);
      }
    }
  }
  checks.push({
    id: "balance_sheet_balance",
    name: "Balance Sheet Reconciliation (Assets = Liabilities + Equity)",
    status: bsImbalancedRows.length > 0 ? "fail" : "pass",
    detail:
      bsImbalancedRows.length > 0
        ? "Balance sheet equation imbalance detected in one or more periods."
        : "Balance sheet reconciles within tolerance across periods.",
    formulaNote: "|Total Assets - (Total Liabilities + Total Equity)| <= max(0.01, 0.5% of Total Assets).",
    offendingRowIds: bsImbalancedRows.map((r) => r.id),
    offendingRowNumbers: bsImbalancedRows.map((r) => r.rowNumber),
    weight: 15,
  });

  const niMismatchRows: FinancialRow[] = [];
  for (const p of periods) {
    const isNet = rows.find(
      (r) => r.period === p && r.statement === "IS" && matchItem(r, [/net income/i]) && Number.isFinite(r.amount)
    );
    const cfNet = rows.find(
      (r) => r.period === p && r.statement === "CF" && matchItem(r, [/net income/i]) && Number.isFinite(r.amount)
    );
    if (isNet && cfNet && Math.abs(isNet.amount - cfNet.amount) > 0.01) {
      niMismatchRows.push(isNet, cfNet);
    }
  }
  checks.push({
    id: "net_income_tie",
    name: "Income Statement Net Income -> Cash Flow Tie",
    status: niMismatchRows.length > 0 ? "fail" : "pass",
    detail:
      niMismatchRows.length > 0
        ? "Net income on Income Statement does not match Net Income line on Cash Flow."
        : "Net income ties cleanly between Income Statement and Cash Flow (where both present).",
    formulaNote: "|IS_Net_Income - CF_Net_Income| <= 0.01 for matching periods.",
    offendingRowIds: niMismatchRows.map((r) => r.id),
    offendingRowNumbers: niMismatchRows.map((r) => r.rowNumber),
    weight: 10,
  });

  const cashMismatchRows: FinancialRow[] = [];
  for (const p of periods) {
    const cfCash = rows.find(
      (r) => r.period === p && r.statement === "CF" && matchItem(r, [/ending cash|cash at end/i]) && Number.isFinite(r.amount)
    );
    const bsCash = rows.find(
      (r) => r.period === p && r.statement === "BS" && matchItem(r, [/^cash( and cash equivalents)?$/i]) && Number.isFinite(r.amount)
    );
    if (cfCash && bsCash && Math.abs(cfCash.amount - bsCash.amount) > 0.01) {
      cashMismatchRows.push(cfCash, bsCash);
    }
  }
  checks.push({
    id: "ending_cash_tie",
    name: "Cash Flow Ending Cash -> Balance Sheet Cash Tie",
    status: cashMismatchRows.length > 0 ? "fail" : "pass",
    detail:
      cashMismatchRows.length > 0
        ? "Ending cash on Cash Flow does not match Balance Sheet cash."
        : "Ending cash ties to Balance Sheet cash (where both present).",
    formulaNote: "|CF_Ending_Cash - BS_Cash| <= 0.01 for matching periods.",
    offendingRowIds: cashMismatchRows.map((r) => r.id),
    offendingRowNumbers: cashMismatchRows.map((r) => r.rowNumber),
    weight: 10,
  });

  const subtotalMismatchRows: FinancialRow[] = [];
  for (const p of periods) {
    const rev = rows.find((r) => r.period === p && r.statement === "IS" && matchItem(r, [/^revenue$/i]));
    const cogs = rows.find((r) => r.period === p && r.statement === "IS" && matchItem(r, [/cogs|cost of goods/i]));
    const gp = rows.find((r) => r.period === p && r.statement === "IS" && matchItem(r, [/gross profit/i]));
    if (rev && cogs && gp && Number.isFinite(rev.amount) && Number.isFinite(cogs.amount) && Number.isFinite(gp.amount)) {
      const expectedGp = rev.amount - Math.abs(cogs.amount);
      if (Math.abs(expectedGp - gp.amount) > Math.max(0.01, Math.abs(expectedGp) * 0.005)) {
        subtotalMismatchRows.push(rev, cogs, gp);
      }
    }
  }
  checks.push({
    id: "subtotal_tie",
    name: "Subtotal & Component Reconciliation",
    status: subtotalMismatchRows.length > 0 ? "warn" : "pass",
    detail:
      subtotalMismatchRows.length > 0
        ? "Gross Profit differs from Revenue minus COGS in one or more periods."
        : "Subtotals reconcile with component line items.",
    formulaNote: "Gross Profit = Revenue - |COGS| within tolerance.",
    offendingRowIds: subtotalMismatchRows.map((r) => r.id),
    offendingRowNumbers: subtotalMismatchRows.map((r) => r.rowNumber),
    weight: 10,
  });

  const totalWeight = checks.reduce((acc, c) => acc + c.weight, 0) || 100;
  const earned = checks.reduce((acc, c) => {
    if (c.status === "pass") return acc + c.weight;
    if (c.status === "warn") return acc + c.weight * 0.5;
    return acc;
  }, 0);

  const score = Math.max(0, Math.min(100, Math.round((earned / totalWeight) * 100)));
  const errorsCount = checks.filter((c) => c.status === "fail").length;
  const warningsCount = checks.filter((c) => c.status === "warn").length;

  return {
    score,
    formulaExplanation:
      "Quality Score = round( (sum(pass * weight) + sum(warn * 0.5 * weight)) / sum(weight) * 100 ). Failed checks score 0.",
    errorsCount,
    warningsCount,
    checks,
  };
}

export function buildTrendAndMetrics(rows: FinancialRow[]): {
  trend: PeriodTrendPoint[];
  metrics: DerivedMetricItem[];
} {
  const orderedPeriods = Array.from(
    new Map(
      rows
        .filter((r) => r.period && r.period !== "UNSPECIFIED")
        .map((r) => [r.period, normalizePeriodAndDate(r.period).sortKey])
    ).entries()
  )
    .sort((a, b) => a[1] - b[1])
    .map(([period]) => period);

  const trend: PeriodTrendPoint[] = orderedPeriods.map((period) => {
    const pRows = rows.filter((r) => r.period === period && Number.isFinite(r.amount));
    const asOfDate = pRows[0]?.asOfDate ?? period;

    const revRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/revenue/i]));
    const cogsRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/cogs|cost of goods/i]));
    const gpRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/gross profit/i]));
    const opexRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/opex|operating expense/i]));
    const daRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/depreciation|amortization|d&a/i]));
    const ebitdaRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/ebitda/i]));
    const niRow = pRows.find((r) => r.statement === "IS" && matchItem(r, [/net income/i]));
    const ocfRow = pRows.find((r) => r.statement === "CF" && matchItem(r, [/operating cash/i]));
    const cashRow = pRows.find((r) => r.statement === "BS" && matchItem(r, [/^cash/i]));

    const revenue = revRow?.amount ?? 0;
    const grossProfit = gpRow ? gpRow.amount : revenue - Math.abs(cogsRow?.amount ?? 0);
    const operatingIncome = grossProfit - Math.abs(opexRow?.amount ?? 0);
    const ebitda = ebitdaRow ? ebitdaRow.amount : operatingIncome + Math.abs(daRow?.amount ?? 0);
    const netIncome = niRow?.amount ?? 0;
    const operatingCashFlow = ocfRow?.amount ?? 0;
    const cashBalance = cashRow?.amount ?? 0;

    return {
      period,
      asOfDate,
      revenue,
      grossProfit,
      ebitda,
      netIncome,
      operatingCashFlow,
      cashBalance,
    };
  });

  const latestPeriod = orderedPeriods[orderedPeriods.length - 1] ?? "";
  const prevPeriod = orderedPeriods[orderedPeriods.length - 2] ?? "";
  const latestRows = rows.filter((r) => r.period === latestPeriod && Number.isFinite(r.amount));
  const prevRows = rows.filter((r) => r.period === prevPeriod && Number.isFinite(r.amount));

  const latestPoint = trend[trend.length - 1];
  const prevPoint = trend[trend.length - 2];

  const revGrowth =
    latestPoint && prevPoint && prevPoint.revenue !== 0
      ? `${(((latestPoint.revenue - prevPoint.revenue) / Math.abs(prevPoint.revenue)) * 100).toFixed(1)}%`
      : "—";

  const grossMargin =
    latestPoint && latestPoint.revenue !== 0
      ? `${((latestPoint.grossProfit / latestPoint.revenue) * 100).toFixed(1)}%`
      : "—";

  const ebitdaMargin =
    latestPoint && latestPoint.revenue !== 0
      ? `${((latestPoint.ebitda / latestPoint.revenue) * 100).toFixed(1)}%`
      : "—";

  const netMargin =
    latestPoint && latestPoint.revenue !== 0
      ? `${((latestPoint.netIncome / latestPoint.revenue) * 100).toFixed(1)}%`
      : "—";

  const currAssets = latestRows.find((r) => matchItem(r, [/current assets/i]));
  const currLiab = latestRows.find((r) => matchItem(r, [/current liabilities/i]));
  const currentRatio =
    currAssets && currLiab && currLiab.amount !== 0
      ? `${(currAssets.amount / currLiab.amount).toFixed(2)}x`
      : "—";

  const totalDebt = latestRows.find((r) => matchItem(r, [/total debt|debt/i]));
  const totalEquity = latestRows.find((r) => matchItem(r, [/total equity|equity/i]));
  const debtToEquity =
    totalDebt && totalEquity && totalEquity.amount !== 0
      ? `${(totalDebt.amount / totalEquity.amount).toFixed(2)}x`
      : "—";

  const workingCapital =
    currAssets && currLiab
      ? `${(currAssets.amount - currLiab.amount).toLocaleString(undefined, { maximumFractionDigits: 1 })}`
      : "—";

  const capex = latestRows.find((r) => r.statement === "CF" && matchItem(r, [/capex|capital expenditure/i]));
  const fcf = latestPoint
    ? `${(latestPoint.operatingCashFlow - Math.abs(capex?.amount ?? 0)).toLocaleString(undefined, { maximumFractionDigits: 1 })}`
    : "—";

  const metrics: DerivedMetricItem[] = [
    {
      id: "rev_growth",
      label: "Revenue Growth (Period-over-Period)",
      valueText: revGrowth,
      formula: "(Revenue_t - Revenue_{t-1}) / |Revenue_{t-1}|",
      sourceRowIds: [
        ...latestRows.filter((r) => matchItem(r, [/revenue/i])).map((r) => r.id),
        ...prevRows.filter((r) => matchItem(r, [/revenue/i])).map((r) => r.id),
      ],
      sourceSummary: prevPeriod ? `${prevPeriod} -> ${latestPeriod}` : "Requires at least 2 periods",
    },
    {
      id: "gross_margin",
      label: "Gross Margin",
      valueText: grossMargin,
      formula: "Gross Profit / Revenue",
      sourceRowIds: latestRows.filter((r) => matchItem(r, [/gross profit|revenue/i])).map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "ebitda_margin",
      label: "EBITDA Margin",
      valueText: ebitdaMargin,
      formula: "EBITDA / Revenue",
      sourceRowIds: latestRows.filter((r) => matchItem(r, [/ebitda|revenue/i])).map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "net_margin",
      label: "Net Profit Margin",
      valueText: netMargin,
      formula: "Net Income / Revenue",
      sourceRowIds: latestRows.filter((r) => matchItem(r, [/net income|revenue/i])).map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "current_ratio",
      label: "Current Ratio",
      valueText: currentRatio,
      formula: "Current Assets / Current Liabilities",
      sourceRowIds: [currAssets?.id, currLiab?.id].filter(Boolean) as string[],
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "debt_to_equity",
      label: "Debt / Equity",
      valueText: debtToEquity,
      formula: "Total Debt / Total Equity",
      sourceRowIds: [totalDebt?.id, totalEquity?.id].filter(Boolean) as string[],
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "working_capital",
      label: "Working Capital",
      valueText: workingCapital,
      formula: "Current Assets - Current Liabilities",
      sourceRowIds: [currAssets?.id, currLiab?.id].filter(Boolean) as string[],
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
    {
      id: "free_cash_flow",
      label: "Free Cash Flow",
      valueText: fcf,
      formula: "Operating Cash Flow - |CapEx|",
      sourceRowIds: latestRows
        .filter((r) => r.statement === "CF" && matchItem(r, [/operating cash|capex/i]))
        .map((r) => r.id),
      sourceSummary: `Period ${latestPeriod || "N/A"}`,
    },
  ];

  return { trend, metrics };
}

export function createDemoDataset(): SavedDatasetRecord {
  const rawDemo: Array<[string, StatementKind, string, number, boolean?]> = [
    ["2024-Q1", "IS", "Revenue", 1250],
    ["2024-Q1", "IS", "COGS", 450],
    ["2024-Q1", "IS", "Gross Profit", 800, true],
    ["2024-Q1", "IS", "OpEx", 420],
    ["2024-Q1", "IS", "EBITDA", 440, true],
    ["2024-Q1", "IS", "Net Income", 260, true],
    ["2024-Q1", "BS", "Cash", 620],
    ["2024-Q1", "BS", "Current Assets", 1480],
    ["2024-Q1", "BS", "Current Liabilities", 640],
    ["2024-Q1", "BS", "Total Assets", 3100, true],
    ["2024-Q1", "BS", "Debt", 700],
    ["2024-Q1", "BS", "Total Equity", 1950, true],
    ["2024-Q1", "CF", "Net Income", 260],
    ["2024-Q1", "CF", "Operating Cash Flow", 330, true],
    ["2024-Q1", "CF", "CapEx", -90],
    ["2024-Q1", "CF", "Ending Cash", 620, true],

    ["2024-Q2", "IS", "Revenue", 1380],
    ["2024-Q2", "IS", "COGS", 483],
    ["2024-Q2", "IS", "Gross Profit", 897, true],
    ["2024-Q2", "IS", "OpEx", 445],
    ["2024-Q2", "IS", "EBITDA", 515, true],
    ["2024-Q2", "IS", "Net Income", 312, true],
    ["2024-Q2", "BS", "Cash", 765],
    ["2024-Q2", "BS", "Current Assets", 1650],
    ["2024-Q2", "BS", "Current Liabilities", 680],
    ["2024-Q2", "BS", "Total Assets", 3340, true],
    ["2024-Q2", "BS", "Debt", 680],
    ["2024-Q2", "BS", "Total Equity", 2160, true],
    ["2024-Q2", "CF", "Net Income", 312],
    ["2024-Q2", "CF", "Operating Cash Flow", 390, true],
    ["2024-Q2", "CF", "CapEx", -105],
    ["2024-Q2", "CF", "Ending Cash", 765, true],

    ["2024-Q3", "IS", "Revenue", 1510],
    ["2024-Q3", "IS", "COGS", 513.4],
    ["2024-Q3", "IS", "Gross Profit", 996.6, true],
    ["2024-Q3", "IS", "OpEx", 470],
    ["2024-Q3", "IS", "EBITDA", 590, true],
    ["2024-Q3", "IS", "Net Income", 368, true],
    ["2024-Q3", "BS", "Cash", 940],
    ["2024-Q3", "BS", "Current Assets", 1840],
    ["2024-Q3", "BS", "Current Liabilities", 710],
    ["2024-Q3", "BS", "Total Assets", 3610, true],
    ["2024-Q3", "BS", "Debt", 650],
    ["2024-Q3", "BS", "Total Equity", 2390, true],
    ["2024-Q3", "CF", "Net Income", 368],
    ["2024-Q3", "CF", "Operating Cash Flow", 455, true],
    ["2024-Q3", "CF", "CapEx", -115],
    ["2024-Q3", "CF", "Ending Cash", 940, true],

    ["2024-Q4", "IS", "Revenue", 1660],
    ["2024-Q4", "IS", "COGS", 547.8],
    ["2024-Q4", "IS", "Gross Profit", 1112.2, true],
    ["2024-Q4", "IS", "OpEx", 495],
    ["2024-Q4", "IS", "EBITDA", 685, true],
    ["2024-Q4", "IS", "Net Income", 435, true],
    ["2024-Q4", "BS", "Cash", 1160],
    ["2024-Q4", "BS", "Current Assets", 2060],
    ["2024-Q4", "BS", "Current Liabilities", 740],
    ["2024-Q4", "BS", "Total Assets", 3920, true],
    ["2024-Q4", "BS", "Debt", 620],
    ["2024-Q4", "BS", "Total Equity", 2680, true],
    ["2024-Q4", "CF", "Net Income", 435],
    ["2024-Q4", "CF", "Operating Cash Flow", 520, true],
    ["2024-Q4", "CF", "CapEx", -120],
    ["2024-Q4", "CF", "Ending Cash", 1160, true],
  ];

  const rows: FinancialRow[] = rawDemo.map(([rawPeriod, statement, lineItem, amount, isSubtotal], idx) => {
    const { period, asOfDate } = normalizePeriodAndDate(rawPeriod);
    return {
      id: `demo-row-${idx + 1}`,
      rowNumber: idx + 2,
      period,
      asOfDate,
      statement,
      lineItem,
      amount,
      rawAmountText: String(amount),
      currency: "USD",
      unit: "thousands",
      isSubtotal: Boolean(isSubtotal),
    };
  });

  const validation = runValidationAndReconciliation(rows, []);
  return {
    id: "demo-orbistone-fy2024",
    name: "Orbistone Sample Quarterly Statements (FY2024)",
    sourceKind: "demo",
    currency: "USD",
    unit: "thousands",
    periods: ["2024-Q1", "2024-Q2", "2024-Q3", "2024-Q4"],
    rowCount: rows.length,
    qualityScore: validation.score,
    isVerified: validation.errorsCount === 0 && validation.score >= 80,
    savedAt: "2026-12-06T00:00:00.000Z",
    storageMode: "localStorage",
    rows,
  };
}


export type IndustryKind = "Retail" | "Restaurant & Hospitality" | "Real Estate" | "Corporate & SaaS";

export interface SheetClassification {
  rawName: string;
  smartTitle: string;
  targetRoute: string;
  targetLabel: string;
  detectedIndustry: IndustryKind;
  summary: string;
  rowCount: number;
}

export interface CostInsightItem {
  lineItem: string;
  totalAmount: number;
  pctOfRevenue: number;
  growthPct: number | null;
  recommendation: "Reduce / Audit" | "Monitor" | "Reinvest / Scale";
  rationale: string;
}

export interface DatasetIntelligence {
  industry: IndustryKind;
  totalRevenue: number;
  totalExpenses: number;
  netOperatingIncome: number;
  operatingMarginPct: number;
  topCostDriver: CostInsightItem | null;
  fastestGrowingCost: CostInsightItem | null;
  costInsights: CostInsightItem[];
  reinvestmentAreas: string[];
  availableModules: {
    id: string;
    label: string;
    href: string;
    available: boolean;
    reason: string;
  }[];
}

export function detectIndustryFromRows(rows: FinancialRow[], fileName = ""): IndustryKind {
  const blob = (fileName + " " + rows.map((r) => r.lineItem).join(" ")).toLowerCase();
  if (/(food cost|beverage|kitchen|dining|pos|covers|table|restaurant|cafe|menu|prime cost|bar)/.test(blob)) {
    return "Restaurant & Hospitality";
  }
  if (/(rent roll|noi|net operating income|occupancy|cap rate|tenant|property|cam|nnn|lease|mortgage|real estate|hoa)/.test(blob)) {
    return "Real Estate";
  }
  if (/(merchandise|sku|shrinkage|store|same.?store|retail|inventory|ecommerce|fulfillment|returns|basket)/.test(blob)) {
    return "Retail";
  }
  return "Corporate & SaaS";
}

export function inferStatementFromLineItem(lineItem: string): StatementKind {
  const s = lineItem.toLowerCase();
  if (/(cash flow|operating cash|investing|financing|capex|capital expenditure|free cash|fcf|depreciation & amortization)/.test(s)) {
    return "CF";
  }
  if (/(cash and cash|accounts receivable|inventory|total assets|total liabilities|equity|debt|payable|retained earnings|property, plant|real estate value|mortgage balance)/.test(s)) {
    return "BS";
  }
  return "IS";
}

export function classifyWorkbookSheet(
  rawName: string,
  headers: string[],
  rawRows: Record<string, unknown>[],
  fileName = ""
): SheetClassification {
  const sampleText = (
    rawName + " " + headers.join(" ") + " " +
    rawRows.slice(0, 40).map((r) => Object.values(r).join(" ")).join(" ")
  ).toLowerCase();

  const detectedIndustry: IndustryKind =
    /(food|beverage|restaurant|menu|pos|covers)/.test(sampleText) ? "Restaurant & Hospitality" :
    /(rent|noi|occupancy|tenant|property|lease|real estate)/.test(sampleText) ? "Real Estate" :
    /(sku|retail|store|merchandise|shrinkage)/.test(sampleText) ? "Retail" :
    detectIndustryFromRows([], fileName);

  if (/(budget|variance|actual vs|plan|department|opex|expense breakdown|cost center)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Budgeting & Cost Control Schedule",
      targetRoute: "/corporate-finance/budgeting",
      targetLabel: "Open Budgeting",
      detectedIndustry,
      summary: "Contains departmental or line-item expense and variance figures ready for budget optimization.",
      rowCount: rawRows.length,
    };
  }
  if (/(forecast|projection|2027|2028|2029|estimate|scenario|guidance)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Financial Forecast & Projections",
      targetRoute: "/corporate-finance/financial-forecasting",
      targetLabel: "Open Forecasting",
      detectedIndustry,
      summary: "Forward-looking revenue, margin, and growth assumptions detected.",
      rowCount: rawRows.length,
    };
  }
  if (/(cash flow|operating cash|runway|burn|working capital|fcf|capex)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Cash Flow & Runway Statement",
      targetRoute: "/corporate-finance/cash-flow-planning",
      targetLabel: "Open Cash Flow",
      detectedIndustry,
      summary: "Tracks operating cash inflows, outflows, CapEx, and liquidity runway.",
      rowCount: rawRows.length,
    };
  }
  if (/(balance sheet|assets|liabilities|equity|debt|receivable|payable)/.test(sampleText)) {
    return {
      rawName,
      smartTitle: "Balance Sheet & Capital Structure",
      targetRoute: "/corporate-finance/financial-statements",
      targetLabel: "Open Statements",
      detectedIndustry,
      summary: "Assets, liabilities, working capital, and equity balances.",
      rowCount: rawRows.length,
    };
  }
  return {
    rawName,
    smartTitle: `${detectedIndustry} P&L & Profitability`,
    targetRoute: "/corporate-finance/profitability-analysis",
    targetLabel: "Open Profitability",
    detectedIndustry,
    summary: "Revenue, direct costs, operating expenses, and net margin performance.",
    rowCount: rawRows.length,
  };
}

export function normalizeMessyMatrixToRows(
  matrix: unknown[][],
  sheetName: string,
  defaultCurrency: CurrencyCode = "USD",
  defaultUnit: UnitScale = "thousands"
): { headers: string[]; rows: Record<string, string>[] } {
  const nonEmptyRows = matrix
    .map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? "").trim()) : []))
    .filter((r) => r.some((cell) => cell.length > 0));

  if (nonEmptyRows.length < 2) {
    return { headers: [], rows: [] };
  }

  let headerIdx = 0;
  for (let i = 0; i < Math.min(12, nonEmptyRows.length - 1); i++) {
    const filled = nonEmptyRows[i].filter(Boolean);
    const joined = filled.join(" ").toLowerCase();
    if (
      filled.length >= 2 &&
      /(period|line.?item|account|description|revenue|amount|q1|q2|jan|feb|2023|2024|2025|2026|fy|category|item|department)/.test(joined)
    ) {
      headerIdx = i;
      break;
    }
    if (filled.length >= 3) {
      headerIdx = i;
      break;
    }
  }

  const rawHeaders = nonEmptyRows[headerIdx];
  const validColIndices: number[] = [];
  rawHeaders.forEach((h, cIdx) => {
    const hasHeader = h.length > 0;
    const hasData = nonEmptyRows.slice(headerIdx + 1).some((r) => (r[cIdx] ?? "").length > 0);
    if (hasHeader || hasData) validColIndices.push(cIdx);
  });

  const cleanHeaders = validColIndices.map((cIdx, idx) => rawHeaders[cIdx] || `Column_${idx + 1}`);
  const dataRows = nonEmptyRows.slice(headerIdx + 1);

  const periodColPattern = /^(20\d{2}[-/]?Q[1-4]|Q[1-4]\s*20\d{2}|FY\s*20\d{2}|20\d{2}[-/]\d{1,2}|20\d{2}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i;
  const periodCols = cleanHeaders
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => periodColPattern.test(h.trim()));

  const hasExplicitAmountCol = cleanHeaders.some((h) => /^(amount|value|total|balance|actual|budget)$/i.test(h.trim()));

  if (periodCols.length >= 2 && !hasExplicitAmountCol) {
    const itemColIdx = Math.max(
      0,
      cleanHeaders.findIndex((h) => /(line.?item|account|description|item|category|metric|department|name)/i.test(h))
    );
    const stmtColIdx = cleanHeaders.findIndex((h) => /^(statement|stmt|type)$/i.test(h.trim()));

    const unpivoted: Record<string, string>[] = [];
    for (const r of dataRows) {
      const cells = validColIndices.map((cIdx) => r[cIdx] ?? "");
      const lineItem = (cells[itemColIdx] ?? "").trim();
      if (!lineItem || /^(note|source|disclaimer|page\s+\d+)/i.test(lineItem)) continue;

      const explicitStmt = stmtColIdx >= 0 ? normalizeStatement(cells[stmtColIdx]) : null;
      const statement = explicitStmt ?? inferStatementFromLineItem(lineItem);

      for (const pCol of periodCols) {
        const rawVal = (cells[pCol.i] ?? "").trim();
        if (!rawVal || rawVal === "-" || rawVal === "—") continue;
        const parsedNum = parseFinancialNumber(rawVal);
        if (parsedNum.value === null) continue;
        unpivoted.push({
          Period: pCol.h.trim(),
          Statement: statement,
          "Line Item": lineItem,
          Amount: rawVal,
          Currency: defaultCurrency,
          Unit: defaultUnit,
          _sheet: sheetName,
        });
      }
    }
    if (unpivoted.length > 0) {
      return {
        headers: ["Period", "Statement", "Line Item", "Amount", "Currency", "Unit"],
        rows: unpivoted,
      };
    }
  }

  const records: Record<string, string>[] = [];
  for (const r of dataRows) {
    const cells = validColIndices.map((cIdx) => r[cIdx] ?? "");
    if (cells.filter(Boolean).length < 2) continue;
    const rec: Record<string, string> = {};
    cleanHeaders.forEach((h, idx) => {
      rec[h] = cells[idx] ?? "";
    });
    records.push(rec);
  }
  return { headers: cleanHeaders, rows: records };
}

export function buildIndustrySampleRows(industry: IndustryKind): {
  name: string;
  rows: FinancialRow[];
  currency: CurrencyCode;
  unit: UnitScale;
} {
  const mk = (
    idx: number,
    period: string,
    asOfDate: string,
    statement: StatementKind,
    lineItem: string,
    amount: number
  ): FinancialRow => ({
    id: `sample-${idx}-${period}-${lineItem.replace(/\s+/g, "_")}`,
    rowNumber: idx,
    period,
    asOfDate,
    statement,
    lineItem,
    amount,
    rawAmountText: String(amount),
    currency: "USD",
    unit: "thousands",
  });

  if (industry === "Restaurant & Hospitality") {
    return {
      name: "Bistro Group — Multi-Unit Restaurant P&L (Sample)",
      currency: "USD",
      unit: "thousands",
      rows: [
        mk(1, "2026-Q1", "2026-03-31", "IS", "Dine-In & Delivery Revenue", 840),
        mk(2, "2026-Q1", "2026-03-31", "IS", "Food & Beverage COGS", 268),
        mk(3, "2026-Q1", "2026-03-31", "IS", "Kitchen & Front-of-House Labor", 252),
        mk(4, "2026-Q1", "2026-03-31", "IS", "Occupancy & NNN Rent", 76),
        mk(5, "2026-Q1", "2026-03-31", "IS", "Delivery App Commissions & Marketing", 54),
        mk(6, "2026-Q1", "2026-03-31", "IS", "Net Income", 132),
        mk(7, "2026-Q1", "2026-03-31", "CF", "Operating Cash Flow", 158),
        mk(8, "2026-Q1", "2026-03-31", "BS", "Cash and Cash Equivalents", 410),
        mk(9, "2026-Q2", "2026-06-30", "IS", "Dine-In & Delivery Revenue", 930),
        mk(10, "2026-Q2", "2026-06-30", "IS", "Food & Beverage COGS", 295),
        mk(11, "2026-Q2", "2026-06-30", "IS", "Kitchen & Front-of-House Labor", 274),
        mk(12, "2026-Q2", "2026-06-30", "IS", "Occupancy & NNN Rent", 76),
        mk(13, "2026-Q2", "2026-06-30", "IS", "Delivery App Commissions & Marketing", 68),
        mk(14, "2026-Q2", "2026-06-30", "IS", "Net Income", 156),
        mk(15, "2026-Q2", "2026-06-30", "CF", "Operating Cash Flow", 184),
        mk(16, "2026-Q2", "2026-06-30", "BS", "Cash and Cash Equivalents", 540),
      ],
    };
  }

  if (industry === "Real Estate") {
    return {
      name: "Harbor Commercial Properties — Portfolio NOI (Sample)",
      currency: "USD",
      unit: "thousands",
      rows: [
        mk(1, "2026-Q1", "2026-03-31", "IS", "Gross Rental & CAM Revenue", 1420),
        mk(2, "2026-Q1", "2026-03-31", "IS", "Property Maintenance & Utilities", 215),
        mk(3, "2026-Q1", "2026-03-31", "IS", "Property Tax & Insurance", 180),
        mk(4, "2026-Q1", "2026-03-31", "IS", "Leasing & Tenant Improvement Marketing", 65),
        mk(5, "2026-Q1", "2026-03-31", "IS", "Net Operating Income (NOI)", 960),
        mk(6, "2026-Q1", "2026-03-31", "CF", "Operating Cash Flow", 620),
        mk(7, "2026-Q1", "2026-03-31", "BS", "Cash and Cash Equivalents", 1850),
        mk(8, "2026-Q2", "2026-06-30", "IS", "Gross Rental & CAM Revenue", 1490),
        mk(9, "2026-Q2", "2026-06-30", "IS", "Property Maintenance & Utilities", 224),
        mk(10, "2026-Q2", "2026-06-30", "IS", "Property Tax & Insurance", 182),
        mk(11, "2026-Q2", "2026-06-30", "IS", "Leasing & Tenant Improvement Marketing", 72),
        mk(12, "2026-Q2", "2026-06-30", "IS", "Net Operating Income (NOI)", 1012),
        mk(13, "2026-Q2", "2026-06-30", "CF", "Operating Cash Flow", 665),
        mk(14, "2026-Q2", "2026-06-30", "BS", "Cash and Cash Equivalents", 2210),
      ],
    };
  }

  if (industry === "Retail") {
    return {
      name: "Urban Apparel Retail — Omni-Channel Store Report (Sample)",
      currency: "USD",
      unit: "thousands",
      rows: [
        mk(1, "2026-Q1", "2026-03-31", "IS", "In-Store & Online Retail Revenue", 2150),
        mk(2, "2026-Q1", "2026-03-31", "IS", "Merchandise COGS & Freight", 1095),
        mk(3, "2026-Q1", "2026-03-31", "IS", "Store Payroll & Operations", 390),
        mk(4, "2026-Q1", "2026-03-31", "IS", "Performance Ads & Customer Acquisition", 185),
        mk(5, "2026-Q1", "2026-03-31", "IS", "Store Lease & Logistics", 160),
        mk(6, "2026-Q1", "2026-03-31", "IS", "Net Income", 240),
        mk(7, "2026-Q1", "2026-03-31", "CF", "Operating Cash Flow", 275),
        mk(8, "2026-Q1", "2026-03-31", "BS", "Cash and Cash Equivalents", 790),
        mk(9, "2026-Q2", "2026-06-30", "IS", "In-Store & Online Retail Revenue", 2420),
        mk(10, "2026-Q2", "2026-06-30", "IS", "Merchandise COGS & Freight", 1210),
        mk(11, "2026-Q2", "2026-06-30", "IS", "Store Payroll & Operations", 415),
        mk(12, "2026-Q2", "2026-06-30", "IS", "Performance Ads & Customer Acquisition", 225),
        mk(13, "2026-Q2", "2026-06-30", "IS", "Store Lease & Logistics", 162),
        mk(14, "2026-Q2", "2026-06-30", "IS", "Net Income", 312),
        mk(15, "2026-Q2", "2026-06-30", "CF", "Operating Cash Flow", 345),
        mk(16, "2026-Q2", "2026-06-30", "BS", "Cash and Cash Equivalents", 980),
      ],
    };
  }

  return {
    name: "Apex Enterprise — Corporate FP&A Statements (Sample)",
    currency: "USD",
    unit: "thousands",
    rows: [
      mk(1, "2026-Q1", "2026-03-31", "IS", "Subscription & Enterprise Revenue", 3200),
      mk(2, "2026-Q1", "2026-03-31", "IS", "Cloud Hosting & Delivery COGS", 640),
      mk(3, "2026-Q1", "2026-03-31", "IS", "R&D Engineering Payroll", 980),
      mk(4, "2026-Q1", "2026-03-31", "IS", "Sales & Growth Marketing", 610),
      mk(5, "2026-Q1", "2026-03-31", "IS", "G&A & Facilities", 340),
      mk(6, "2026-Q1", "2026-03-31", "IS", "Net Income", 495),
      mk(7, "2026-Q1", "2026-03-31", "CF", "Operating Cash Flow", 560),
      mk(8, "2026-Q1", "2026-03-31", "BS", "Cash and Cash Equivalents", 2450),
      mk(9, "2026-Q2", "2026-06-30", "IS", "Subscription & Enterprise Revenue", 3580),
      mk(10, "2026-Q2", "2026-06-30", "IS", "Cloud Hosting & Delivery COGS", 695),
      mk(11, "2026-Q2", "2026-06-30", "IS", "R&D Engineering Payroll", 1040),
      mk(12, "2026-Q2", "2026-06-30", "IS", "Sales & Growth Marketing", 690),
      mk(13, "2026-Q2", "2026-06-30", "IS", "G&A & Facilities", 350),
      mk(14, "2026-Q2", "2026-06-30", "IS", "Net Income", 635),
      mk(15, "2026-Q2", "2026-06-30", "CF", "Operating Cash Flow", 710),
      mk(16, "2026-Q2", "2026-06-30", "BS", "Cash and Cash Equivalents", 2980),
    ],
  };
}

export function analyzeDatasetIntelligence(rows: FinancialRow[], fileName = ""): DatasetIntelligence {
  const industry = detectIndustryFromRows(rows, fileName);
  const periods = Array.from(new Set(rows.map((r) => r.period))).sort();
  const latestPeriod = periods[periods.length - 1] ?? "";
  const prevPeriod = periods.length >= 2 ? periods[periods.length - 2] : "";

  const isRevenueLine = (name: string) =>
    /(revenue|sales|rental|cam|income from operations|top.?line)/i.test(name) &&
    !/(net income|operating income|cost of|tax)/i.test(name);

  const isBottomLine = (name: string) =>
    /(net income|ebitda|gross profit|net operating income|noi|operating profit|total )/i.test(name);

  const isRows = rows.filter((r) => r.statement === "IS");
  const latestIs = latestPeriod ? isRows.filter((r) => r.period === latestPeriod) : isRows;
  const prevIs = prevPeriod ? isRows.filter((r) => r.period === prevPeriod) : [];

  const totalRevenue = latestIs
    .filter((r) => isRevenueLine(r.lineItem))
    .reduce((sum, r) => sum + Math.abs(r.amount), 0);

  const costRowsLatest = latestIs.filter((r) => !isRevenueLine(r.lineItem) && !isBottomLine(r.lineItem));
  const totalExpenses = costRowsLatest.reduce((sum, r) => sum + Math.abs(r.amount), 0);

  const explicitNet = latestIs.find((r) => /(net income|net operating income|noi)/i.test(r.lineItem));
  const netOperatingIncome = explicitNet ? explicitNet.amount : totalRevenue - totalExpenses;
  const operatingMarginPct = totalRevenue > 0 ? (netOperatingIncome / totalRevenue) * 100 : 0;

  const costInsights: CostInsightItem[] = costRowsLatest
    .map((r) => {
      const amt = Math.abs(r.amount);
      const pctOfRevenue = totalRevenue > 0 ? (amt / totalRevenue) * 100 : 0;
      const prevMatch = prevIs.find((p) => p.lineItem.toLowerCase() === r.lineItem.toLowerCase());
      const growthPct =
        prevMatch && Math.abs(prevMatch.amount) > 0
          ? ((amt - Math.abs(prevMatch.amount)) / Math.abs(prevMatch.amount)) * 100
          : null;

      const isGrowthDriver = /(marketing|ads|acquisition|r&d|engineering|leasing|tenant)/i.test(r.lineItem);
      let recommendation: CostInsightItem["recommendation"] = "Monitor";
      let rationale = `Represents ${pctOfRevenue.toFixed(1)}% of period revenue.`;

      if (pctOfRevenue >= 30 || (growthPct !== null && growthPct > 12 && !isGrowthDriver)) {
        recommendation = "Reduce / Audit";
        rationale = `Largest cost pressure (${pctOfRevenue.toFixed(1)}% of revenue${growthPct !== null ? `, +${growthPct.toFixed(1)}% QoQ` : ""}). Negotiate vendor rates or tighten scheduling.`;
      } else if (isGrowthDriver && operatingMarginPct >= 12) {
        recommendation = "Reinvest / Scale";
        rationale = `High-leverage growth driver at ${pctOfRevenue.toFixed(1)}% of revenue with healthy ${operatingMarginPct.toFixed(1)}% margin headroom.`;
      }

      return {
        lineItem: r.lineItem,
        totalAmount: amt,
        pctOfRevenue,
        growthPct,
        recommendation,
        rationale,
      };
    })
    .sort((a, b) => b.totalAmount - a.totalAmount);

  const topCostDriver = costInsights[0] ?? null;
  const fastestGrowingCost =
    [...costInsights]
      .filter((c) => c.growthPct !== null)
      .sort((a, b) => (b.growthPct ?? -999) - (a.growthPct ?? -999))[0] ?? null;

  const reinvestmentAreas = costInsights
    .filter((c) => c.recommendation === "Reinvest / Scale")
    .map((c) => `${c.lineItem} (${c.pctOfRevenue.toFixed(1)}% of rev)`);

  if (reinvestmentAreas.length === 0 && operatingMarginPct > 10) {
    reinvestmentAreas.push("Customer Acquisition & High-Margin Product/Menu Expansion");
  }

  const hasIS = rows.some((r) => r.statement === "IS");
  const hasBS = rows.some((r) => r.statement === "BS");
  const hasCF = rows.some((r) => r.statement === "CF");

  return {
    industry,
    totalRevenue,
    totalExpenses,
    netOperatingIncome,
    operatingMarginPct,
    topCostDriver,
    fastestGrowingCost,
    costInsights,
    reinvestmentAreas,
    availableModules: [
      {
        id: "budgeting",
        label: "Budgeting & Cost Control",
        href: "/corporate-finance/budgeting",
        available: costInsights.length > 0,
        reason: costInsights.length > 0 ? `${costInsights.length} expense categories ready` : "No expense lines detected",
      },
      {
        id: "forecasting",
        label: "Financial Forecasting",
        href: "/corporate-finance/financial-forecasting",
        available: hasIS,
        reason: hasIS ? `${periods.length} period(s) ready to project` : "Upload P&L / revenue rows to forecast",
      },
      {
        id: "profitability",
        label: "Profitability & Margins",
        href: "/corporate-finance/profitability-analysis",
        available: totalRevenue > 0,
        reason: totalRevenue > 0 ? `${operatingMarginPct.toFixed(1)}% operating margin analyzed` : "Requires revenue & cost rows",
      },
      {
        id: "cashflow",
        label: "Cash Flow & Runway",
        href: "/corporate-finance/cash-flow-planning",
        available: hasCF || hasBS || hasIS,
        reason: hasCF || hasBS ? "Cash & operating cash flow rows found" : "Estimated from P&L net operating cash",
      },
    ],
  };
}

export function applyAiCommandToRows(
  rows: FinancialRow[],
  prompt: string
): { updatedRows: FinancialRow[]; summary: string; changedCount: number } {
  const q = prompt.trim();
  const lower = q.toLowerCase();

  const pctMatch = lower.match(/([+-]?\d+(?:\.\d+)?)\s*%/);
  const deltaPct = pctMatch ? Number(pctMatch[1]) : null;

  const isDecrease = /(cut|reduce|decrease|lower|trim|save|drop)/.test(lower);
  const isIncrease = /(increase|grow|raise|boost|add|spend more|scale)/.test(lower);

  if (deltaPct !== null && (isDecrease || isIncrease || pctMatch?.[1].startsWith("-") || pctMatch?.[1].startsWith("+"))) {
    const signedPct =
      pctMatch?.[1].startsWith("-") || pctMatch?.[1].startsWith("+")
        ? deltaPct
        : isDecrease
          ? -Math.abs(deltaPct)
          : Math.abs(deltaPct);
    const factor = 1 + signedPct / 100;

    const keywords = lower
      .replace(/[^a-z0-9\s&]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !["increase", "decrease", "reduce", "cut", "boost", "grow", "raise", "spend", "more", "less", "all", "the", "for", "and", "costs", "cost", "expense", "expenses"].includes(w));

    let changedCount = 0;
    const updatedRows = rows.map((r) => {
      const itemLower = r.lineItem.toLowerCase();
      const matchesAllExpenses = /(all cost|all expense|opex|overhead)/.test(lower) && r.statement === "IS" && !/(revenue|sales|net income|gross profit)/i.test(itemLower);
      const matchesKeyword = keywords.some((kw) => itemLower.includes(kw));

      if (matchesAllExpenses || matchesKeyword) {
        changedCount++;
        const nextAmt = Number((r.amount * factor).toFixed(2));
        return {
          ...r,
          amount: nextAmt,
          rawAmountText: String(nextAmt),
        };
      }
      return r;
    });

    if (changedCount > 0) {
      return {
        updatedRows,
        changedCount,
        summary: `Applied ${signedPct >= 0 ? "+" : ""}${signedPct}% adjustment across ${changedCount} matching line item(s) and updated all linked dashboards.`,
      };
    }
  }

  const intel = analyzeDatasetIntelligence(rows);
  if (/(which cost|highest cost|most expensive|biggest cost|spend)/.test(lower)) {
    const top = intel.topCostDriver;
    return {
      updatedRows: rows,
      changedCount: 0,
      summary: top
        ? `Highest cost driver is "${top.lineItem}" (${top.pctOfRevenue.toFixed(1)}% of revenue). Recommended reinvestment areas: ${intel.reinvestmentAreas.join(", ")}.`
        : "Upload a P&L or expense file to rank your cost drivers.",
    };
  }

  return {
    updatedRows: rows,
    changedCount: 0,
    summary: `Analyzed ${rows.length} rows (${intel.industry}): Operating margin is ${intel.operatingMarginPct.toFixed(1)}%. Try commands like "Increase marketing by 15%" or "Cut food cost by 8%" to modify the dataset directly.`,
  };
}
