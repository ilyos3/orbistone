"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, Trash2, Upload } from "lucide-react";
import type { FileRecord } from "@/app/api/files/route";
import { ProvenanceBadge } from "@/components/ui/state-primitives";
import type { NormalizedPeriodStatement, ReconciliationCheck } from "@/lib/financial-data";

const STORAGE_KEY = "orbistone_corporate_selected_file_id_v1";
const LEGACY_STORAGE_KEY = "orbistone_corporate_uploaded_data_v1";
const ACTIVE_DATASET_STORAGE_KEY = "orbistone_active_financial_dataset_v1";

interface CorporateFileData {
  fileId: string;
  filename: string;
  fileType?: FileRecord["fileType"];
  sourceMode?: FileRecord["sourceMode"];
  uploadedAt: string;
  currency: string;
  period: string;
  headers: string[];
  rows: Record<string, string | number | null>[];
  rowCount: number;
  warnings: string[];
  statementSheets?: FileRecord["sheets"];
  activeSheetName?: string;
}

interface CorporateActualRecord {
  id: string;
  file_id: string;
  statement_type: string;
  period_label: string;
  line_item: string;
  account_category?: string | null;
  amount: string | number;
  source_amount: string | number;
  scale_multiplier: string | number;
  currency: string;
  source_row_number: number;
}

const STATEMENT_DESTINATIONS = [
  { value: "corporate_income_statement", label: "Income Statement" },
  { value: "corporate_balance_sheet", label: "Balance Sheet" },
  { value: "corporate_cash_flow", label: "Cash Flow Statement" },
] as const;

const SOURCE_SCALES = [
  { value: 1, label: "Units" },
  { value: 1000, label: "Thousands" },
  { value: 1000000, label: "Millions" },
  { value: 1000000000, label: "Billions" },
] as const;

function extractFileData(file: FileRecord): CorporateFileData | null {
  const statementSheets = file.sheets.filter((candidate) => candidate.rows.length > 0);
  const sheet = statementSheets[0];
  if (!sheet) return null;
  return {
    fileId: file.id,
    filename: file.originalFilename,
    fileType: file.fileType,
    sourceMode: file.sourceMode,
    uploadedAt: file.uploadedAt,
    currency: file.detectedCurrency || "USD",
    period: file.detectedPeriod || "Unspecified",
    headers: sheet.headers,
    rows: sheet.rows,
    rowCount: sheet.rowCount,
    warnings: file.warnings,
    statementSheets,
    activeSheetName: sheet.name,
  };
}

function formatCurrency(value: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  }
}

function numericValue(value: string | number | null | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const wrappedNegative = /^\(.*\)$/.test(value.trim());
  const parsed = Number(value.trim().replace(/[,$€£¥₩()\s]/g, ""));
  if (!Number.isFinite(parsed)) return null;
  return wrappedNegative ? -Math.abs(parsed) : parsed;
}

export function CorporateFileWorkspace() {
  const [fileData, setFileData] = useState<CorporateFileData | null>(null);
  const [availableFiles, setAvailableFiles] = useState<FileRecord[]>([]);
  const [amountColumn, setAmountColumn] = useState("");
  const [search, setSearch] = useState("");
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestedFileId, setRequestedFileId] = useState<string | null>(null);
  const [actuals, setActuals] = useState<CorporateActualRecord[]>([]);
  const [normalizedStatements, setNormalizedStatements] = useState<NormalizedPeriodStatement[]>([]);
  const [reconciliations, setReconciliations] = useState<ReconciliationCheck[]>([]);
  const [actualsLoading, setActualsLoading] = useState(true);
  const [actualsNotice, setActualsNotice] = useState<string | null>(null);
  const [importCurrency, setImportCurrency] = useState("USD");
  const [scaleMultiplier, setScaleMultiplier] = useState<number>(1);
  const [targetDestination, setTargetDestination] =
    useState<(typeof STATEMENT_DESTINATIONS)[number]["value"]>("corporate_income_statement");
  const [savingStatement, setSavingStatement] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const selectFileData = useCallback((next: CorporateFileData) => {
    const statementSheets = next.statementSheets?.filter((sheet) => sheet.rows.length > 0);
    const selectedSheet =
      statementSheets?.find((sheet) => sheet.name === next.activeSheetName) ?? statementSheets?.[0];
    const selected = selectedSheet
      ? {
          ...next,
          headers: selectedSheet.headers,
          rows: selectedSheet.rows,
          rowCount: selectedSheet.rowCount,
          statementSheets,
          activeSheetName: selectedSheet.name,
        }
      : next;
    setFileData(selected);
    setAmountColumn((current) =>
      selected.headers.includes(current)
        ? current
        : selected.headers.find((header) => selected.rows.some((row) => numericValue(row[header]) !== null)) ??
          selected.headers[0] ??
          ""
    );
    setImportCurrency(selected.currency || "USD");
    setScaleMultiplier(1);
    setTargetDestination(
      selected.activeSheetName?.toLowerCase().includes("balance")
        ? "corporate_balance_sheet"
        : selected.activeSheetName?.toLowerCase().includes("cash")
          ? "corporate_cash_flow"
          : "corporate_income_statement"
    );
    try {
      window.localStorage.setItem(STORAGE_KEY, selected.fileId);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loadFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const response = await fetch("/api/files?type=all", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not load uploaded files.");
      }
      const files: FileRecord[] = Array.isArray(data.files) ? data.files : [];
      setAvailableFiles(files);
      const savedId = (() => {
        try {
          return window.localStorage.getItem(STORAGE_KEY);
        } catch {
          return null;
        }
      })();
      const chosen =
        (requestedFileId ? files.find((item) => item.id === requestedFileId) : null) ??
        (savedId ? files.find((item) => item.id === savedId) : null) ??
        files.find((item) => item.sheets.some((sheet) => sheet.rows.length > 0)) ??
        null;
      if (chosen) {
        const extracted = extractFileData(chosen);
        if (extracted) selectFileData(extracted);
      } else {
        setFileData(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load uploaded files.");
    } finally {
      setLoadingFiles(false);
    }
  }, [requestedFileId, selectFileData]);

  const loadActuals = useCallback(async () => {
    setActualsLoading(true);
    setActualsNotice(null);
    try {
      const response = await fetch("/api/corporate-actuals", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setActuals([]);
        setNormalizedStatements([]);
        setReconciliations([]);
        setActualsNotice(data.error || "Saved actuals are unavailable.");
        return;
      }
      const rows = Array.isArray(data.actuals) ? data.actuals : [];
      const stmts = Array.isArray(data.normalizedStatements) ? data.normalizedStatements : [];
      const checks = Array.isArray(data.reconciliations) ? data.reconciliations : [];
      setActuals(rows);
      setNormalizedStatements(stmts);
      setReconciliations(checks);

      if (stmts.length > 0) {
        try {
          window.localStorage.setItem(
            ACTIVE_DATASET_STORAGE_KEY,
            JSON.stringify({
              name: `Corporate Actuals (${stmts.map((s: NormalizedPeriodStatement) => s.period).join(", ")})`,
              source: "corporate_actuals",
              updatedAt: new Date().toISOString(),
              statements: stmts,
            })
          );
        } catch {
          // Ignore storage errors
        }
      }
    } catch {
      setActuals([]);
      setActualsNotice("Saved actuals could not be loaded.");
    } finally {
      setActualsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFiles();
    void loadActuals();
  }, [loadActuals, loadFiles]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const fileId = params.get("fileId");
    if (fileId) setRequestedFileId(fileId);
  }, []);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    setSaveNotice(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/files", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.file) {
        throw new Error(data.error || "Upload failed.");
      }
      const record: FileRecord = data.file;
      setAvailableFiles((current) => [record, ...current.filter((item) => item.id !== record.id)]);
      const extracted = extractFileData(record);
      if (extracted) {
        selectFileData(extracted);
      } else {
        setFileData(null);
        setError(record.errorMessage || "No tabular statement rows could be read from this file.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function handleSelectStatement(sheetName: string) {
    if (!fileData) return;
    setSaveNotice(null);
    selectFileData({ ...fileData, activeSheetName: sheetName });
  }

  async function handleSaveStatement(event: React.FormEvent) {
    event.preventDefault();
    if (!fileData) return;
    setSavingStatement(true);
    setError(null);
    setSaveNotice(null);
    try {
      const response = await fetch("/api/imports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: fileData.fileId,
          sheetName: fileData.activeSheetName || fileData.headers[0] || "Statement",
          targetDestination,
          currency: importCurrency,
          scaleMultiplier,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not save statement to Corporate Finance.");
      }
      setSaveNotice(
        data.message ||
          `Saved ${data.batch?.rowsImported ?? 0} values to Corporate Finance.`
      );
      await loadActuals();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save statement to Corporate Finance.");
    } finally {
      setSavingStatement(false);
    }
  }

  function clearFile() {
    setFileData(null);
    setSaveNotice(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  const filteredRows = useMemo(() => {
    if (!fileData) return [];
    const term = search.trim().toLowerCase();
    if (!term) return fileData.rows;
    return fileData.rows.filter((row) =>
      fileData.headers.some((header) => String(row[header] ?? "").toLowerCase().includes(term))
    );
  }, [fileData, search]);

  const { total, positiveRows, negativeRows } = useMemo(() => {
    if (!fileData || !amountColumn) return { total: 0, positiveRows: 0, negativeRows: 0 };
    let sum = 0;
    let pos = 0;
    let neg = 0;
    for (const row of fileData.rows) {
      const parsed = numericValue(row[amountColumn]);
      if (parsed === null) continue;
      sum += parsed;
      if (parsed > 0) pos += 1;
      else if (parsed < 0) neg += 1;
    }
    return { total: sum, positiveRows: pos, negativeRows: neg };
  }, [fileData, amountColumn]);

  const latestStatement = normalizedStatements[normalizedStatements.length - 1] ?? null;
  const isPartialPreview = Boolean(fileData && fileData.rowCount > fileData.rows.length);

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-[var(--foreground)]">
              Corporate financial file workspace
            </h2>
            <ProvenanceBadge
              origin={actuals.length > 0 ? "UPLOADED_FILE" : fileData ? "UPLOADED_FILE" : "DEMO"}
              timestamp={fileData?.uploadedAt || "Workspace"}
            />
          </div>
          <p className="text-xs text-[var(--muted-foreground)]">
            {fileData
              ? `Active file: ${fileData.filename} (${fileData.currency})`
              : "Upload a CSV, XLSX, or PDF statement to inspect rows and import actuals."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!loadingFiles && availableFiles.length > 0 ? (
            <label className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
              <span>Uploaded file</span>
              <select
                value={fileData?.fileId ?? ""}
                onChange={(event) => {
                  const chosen = availableFiles.find((item) => item.id === event.target.value);
                  if (!chosen) return;
                  const extracted = extractFileData(chosen);
                  if (extracted) {
                    setError(null);
                    selectFileData(extracted);
                  } else {
                    setError(chosen.errorMessage || "No tabular statement rows could be read from this file.");
                  }
                }}
                className="max-w-xs rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
              >
                {availableFiles.map((file) => (
                  <option key={file.id} value={file.id}>
                    {file.originalFilename}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-95">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "Uploading..." : "Upload statement"}</span>
            <input
              type="file"
              accept=".csv,.xlsx,.xls,.pdf"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-[var(--negative)]"
        >
          {error}
        </div>
      ) : null}

      {saveNotice ? (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-[var(--positive)]"
        >
          {saveNotice}
        </div>
      ) : null}

      {fileData ? (
        <>
          <form
            onSubmit={handleSaveStatement}
            className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--secondary-surface)] p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <label className="block text-xs text-[var(--muted-foreground)]">
              Statement type
              <select
                value={targetDestination}
                onChange={(event) =>
                  setTargetDestination(
                    event.target.value as (typeof STATEMENT_DESTINATIONS)[number]["value"]
                  )
                }
                className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
              >
                {STATEMENT_DESTINATIONS.map((dest) => (
                  <option key={dest.value} value={dest.value}>
                    {dest.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs text-[var(--muted-foreground)]">
              Currency
              <input
                type="text"
                maxLength={3}
                value={importCurrency}
                onChange={(event) => setImportCurrency(event.target.value.toUpperCase())}
                className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 font-mono text-xs text-[var(--foreground)]"
              />
            </label>

            <label className="block text-xs text-[var(--muted-foreground)]">
              Source scale
              <select
                value={scaleMultiplier}
                onChange={(event) => setScaleMultiplier(Number(event.target.value))}
                className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
              >
                {SOURCE_SCALES.map((scale) => (
                  <option key={scale.value} value={scale.value}>
                    {scale.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingStatement || isPartialPreview}
                className="w-full rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] hover:opacity-95 disabled:opacity-50"
              >
                {savingStatement ? "Saving..." : "Save statement to Corporate Finance"}
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[var(--primary)]" />
              <span>
                {fileData.activeSheetName ? `Sheet: ${fileData.activeSheetName}` : "Tabular statement"} ·{" "}
                {fileData.rows.length.toLocaleString()} rows in preview
              </span>
            </div>
            {fileData.statementSheets && fileData.statementSheets.length > 1 ? (
              <label className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                Statement
                <select
                  value={fileData.activeSheetName ?? ""}
                  onChange={(event) => handleSelectStatement(event.target.value)}
                  className="max-w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
                >
                  {fileData.statementSheets.map((sheet) => (
                    <option key={sheet.name} value={sheet.name}>
                      {sheet.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <button
              type="button"
              onClick={clearFile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear from workspace
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <p className="text-[11px] text-[var(--muted-foreground)]">Rows available</p>
              <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                {fileData.rowCount.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <label htmlFor="corporate-amount-column" className="text-[11px] text-[var(--muted-foreground)]">
                Total this numeric column
              </label>
              <select
                id="corporate-amount-column"
                value={amountColumn}
                onChange={(event) => setAmountColumn(event.target.value)}
                className="mt-1 block max-w-full rounded border border-[var(--border)] bg-[var(--input)] px-2 py-1 text-xs text-[var(--foreground)]"
              >
                {fileData.headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
              <p className="mt-1 truncate text-sm font-semibold text-[var(--foreground)]">
                {formatCurrency(total, fileData.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <p className="text-[11px] text-[var(--muted-foreground)]">Positive values in preview</p>
              <p className="mt-1 text-lg font-semibold text-[var(--positive)]">
                {positiveRows.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <p className="text-[11px] text-[var(--muted-foreground)]">Negative values in preview</p>
              <p className="mt-1 text-lg font-semibold text-[var(--negative)]">
                {negativeRows.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Uploaded data preview</h3>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filter rows..."
              aria-label="Filter uploaded file rows"
              className="w-full max-w-xs rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
            />
          </div>
          <div className="max-h-96 overflow-auto rounded-lg border border-[var(--border)]">
            <table className="w-full min-w-max text-left text-xs">
              <thead className="sticky top-0 bg-[var(--table-header)] text-[var(--muted-foreground)]">
                <tr>
                  {fileData.headers.map((header) => (
                    <th key={header} className="px-3 py-2 font-semibold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredRows.slice(0, 50).map((row, index) => (
                  <tr key={`${fileData.fileId}-${index}`} className="text-[var(--foreground)]">
                    {fileData.headers.map((header) => (
                      <td key={header} className="max-w-xs truncate px-3 py-2">
                        {String(row[header] ?? "—")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary-surface)] px-4 py-5 text-xs text-[var(--muted-foreground)]">
          No financial file is loaded. Upload a CSV, Excel workbook, or text-based PDF statement above to replace the demo-only sample with inspectable data.
        </div>
      )}

      {latestStatement ? (
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--secondary-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Normalized Statement Summary ({latestStatement.period})
            </h3>
            <span className="text-[11px] text-[var(--muted-foreground)]">
              {normalizedStatements.length} period(s) normalized
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-2.5">
              <p className="text-[11px] text-[var(--muted-foreground)]">Revenue</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--foreground)]">
                {formatCurrency(latestStatement.revenue, latestStatement.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-2.5">
              <p className="text-[11px] text-[var(--muted-foreground)]">Gross Profit</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--foreground)]">
                {formatCurrency(latestStatement.grossProfit, latestStatement.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-2.5">
              <p className="text-[11px] text-[var(--muted-foreground)]">Operating Profit (EBIT)</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--foreground)]">
                {formatCurrency(latestStatement.operatingProfit, latestStatement.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-2.5">
              <p className="text-[11px] text-[var(--muted-foreground)]">Net Income</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--foreground)]">
                {formatCurrency(latestStatement.netIncome, latestStatement.currency)}
              </p>
            </div>
          </div>
          {reconciliations.length > 0 ? (
            <div className="space-y-1 text-xs">
              {reconciliations.slice(0, 4).map((chk, idx) => (
                <p
                  key={`${chk.code}-${idx}`}
                  className={chk.passed ? "text-[var(--positive)]" : "text-[var(--negative)]"}
                >
                  {chk.passed ? "✓" : "!"} {chk.message}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-3 rounded-xl border border-[var(--border)] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Saved Corporate Actuals</h3>
          <span className="text-[11px] text-[var(--muted-foreground)]">
            {actualsLoading ? "Loading…" : `${actuals.length.toLocaleString()} values`}
          </span>
        </div>
        {actualsNotice ? (
          <p role="status" className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-[var(--muted-foreground)]">
            {actualsNotice}
          </p>
        ) : actuals.length > 0 ? (
          <div className="max-h-72 overflow-auto rounded-lg border border-[var(--border)]">
            <table className="w-full min-w-max text-left text-xs">
              <thead className="sticky top-0 bg-[var(--table-header)] text-[var(--muted-foreground)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Statement</th>
                  <th className="px-3 py-2 font-semibold">Period</th>
                  <th className="px-3 py-2 font-semibold">Line Item</th>
                  <th className="px-3 py-2 font-semibold">Category</th>
                  <th className="px-3 py-2 text-right font-semibold">Amount</th>
                  <th className="px-3 py-2 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {actuals.slice(0, 100).map((actual) => (
                  <tr key={actual.id} className="text-[var(--foreground)]">
                    <td className="px-3 py-2">
                      {actual.statement_type.replace("corporate_", "").replace(/_/g, " ")}
                    </td>
                    <td className="px-3 py-2">{actual.period_label}</td>
                    <td className="px-3 py-2">{actual.line_item}</td>
                    <td className="px-3 py-2 text-[var(--muted-foreground)]">
                      {actual.account_category || "Auto-mapped"}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {formatCurrency(Number(actual.amount), actual.currency)}
                    </td>
                    <td className="px-3 py-2 font-mono">{actual.file_id.slice(0, 8)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : !actualsLoading && !actualsNotice ? (
          <p className="text-xs text-[var(--muted-foreground)]">
            No saved actuals yet. Review a complete statement above and save it to this workspace.
          </p>
        ) : null}
      </div>
    </section>
  );
}
