"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, Trash2, Upload } from "lucide-react";
import type { FileRecord } from "@/app/api/files/route";
import { ProvenanceBadge } from "@/components/ui/state-primitives";

const STORAGE_KEY = "orbistone_corporate_selected_file_id_v1";
const LEGACY_STORAGE_KEY = "orbistone_corporate_uploaded_data_v1";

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
    setRequestedFileId(selected.fileId);
    setSaveNotice(null);
    setSearch("");
    try {
      window.localStorage.setItem(STORAGE_KEY, selected.fileId);
    } catch {
      setError("The file is loaded for this visit, but its selection could not be saved in browser storage.");
    }
  }, []);

  useEffect(() => {
    try {
      const requestedId = new URLSearchParams(window.location.search).get("fileId");
      setRequestedFileId(requestedId || window.localStorage.getItem(STORAGE_KEY));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      setError("The previously selected file could not be restored. Choose it from your uploaded files.");
    }
  }, []);

  const loadFiles = useCallback(async () => {
    setLoadingFiles(true);
    try {
      const response = await fetch("/api/files", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load uploaded files.");
      setAvailableFiles(Array.isArray(data.files) ? data.files : []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load uploaded files.");
    } finally {
      setLoadingFiles(false);
    }
  }, []);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  useEffect(() => {
    setRequestedFileId(new URLSearchParams(window.location.search).get("fileId"));
  }, []);

  useEffect(() => {
    if (!requestedFileId || requestedFileId === fileData?.fileId) return;
    const file = availableFiles.find((item) => item.id === requestedFileId);
    if (!file) {
      if (!loadingFiles) {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          setError("The previous file selection is no longer available and could not be cleared.");
        }
        setRequestedFileId(null);
      }
      return;
    }
    const extracted = extractFileData(file);
    if (!extracted) {
      setError("The selected file has no structured rows available to inspect.");
      return;
    }
    selectFileData(extracted);
  }, [availableFiles, fileData?.fileId, loadingFiles, requestedFileId, selectFileData]);

  const loadActuals = useCallback(async () => {
    setActualsLoading(true);
    try {
      const response = await fetch("/api/corporate-actuals", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setActuals([]);
        setActualsNotice(data.error || "Saved corporate actuals are unavailable.");
        return;
      }
      setActuals(Array.isArray(data.actuals) ? data.actuals : []);
      setActualsNotice(null);
    } catch (loadError) {
      setActuals([]);
      setActualsNotice(
        loadError instanceof Error ? loadError.message : "Saved corporate actuals could not be loaded."
      );
    } finally {
      setActualsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadActuals();
  }, [loadActuals]);

  const numericRows = useMemo(
    () =>
      fileData?.rows.flatMap((row) => {
        const value = numericValue(row[amountColumn]);
        return value === null ? [] : [{ row, value }];
      }) ?? [],
    [amountColumn, fileData]
  );
  const filteredRows = useMemo(() => {
    if (!fileData) return [];
    const query = search.trim().toLowerCase();
    return fileData.rows.filter(
      (row) => !query || fileData.headers.some((header) => String(row[header] ?? "").toLowerCase().includes(query))
    );
  }, [fileData, search]);
  const total = numericRows.reduce((sum, item) => sum + item.value, 0);
  const positiveRows = numericRows.filter((item) => item.value > 0).length;
  const negativeRows = numericRows.filter((item) => item.value < 0).length;

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/files", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.file) {
        throw new Error(data.error || "The file could not be uploaded.");
      }
      const uploadedFile = data.file as FileRecord;
      setAvailableFiles((current) => [
        uploadedFile,
        ...current.filter((item) => item.id !== uploadedFile.id),
      ]);
      const extracted = extractFileData(uploadedFile);
      if (!extracted) {
        throw new Error(
          "The file was uploaded, but no structured rows were detected. For PDFs, use a text-based statement PDF; scanned PDFs need OCR. CSV or Excel files should include a header row."
        );
      }
      selectFileData(extracted);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The file could not be uploaded.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSelectExistingFile = (fileId: string) => {
    const file = availableFiles.find((item) => item.id === fileId);
    if (!file) return;
    const extracted = extractFileData(file);
    if (!extracted) {
      setError("This file has no structured rows to analyze. Use a text-based PDF statement or a CSV/Excel file with a header row.");
      return;
    }
    setError(null);
    selectFileData(extracted);
  };

  const handleSelectStatement = (sheetName: string) => {
    if (!fileData?.statementSheets) return;
    selectFileData({ ...fileData, activeSheetName: sheetName });
  };

  const handleSaveStatement = async () => {
    if (!fileData || !fileData.activeSheetName) return;
    if (fileData.sourceMode !== "supabase") {
      setSaveNotice("This file is only in temporary session memory. Configure private Supabase storage and sign in to save actuals.");
      return;
    }
    if (fileData.rowCount > fileData.rows.length) {
      setSaveNotice("Partial statement imports are disabled. The preview does not contain every source row.");
      return;
    }

    setSavingStatement(true);
    setError(null);
    setSaveNotice(null);
    try {
      const response = await fetch("/api/imports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: fileData.fileId,
          sheetName: fileData.activeSheetName,
          targetDestination,
          currency: importCurrency,
          scaleMultiplier,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.batch) {
        throw new Error(data.error || "Corporate statement could not be saved.");
      }
      setSaveNotice(data.message || "Corporate statement saved.");
      await loadActuals();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Corporate statement could not be saved.");
    } finally {
      setSavingStatement(false);
    }
  };

  const clearFile = () => {
    setFileData(null);
    setRequestedFileId(null);
    setAmountColumn("");
    setSearch("");
    setError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      setError("Could not clear the saved file from browser storage.");
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[var(--primary)]/10 p-2.5 text-[var(--primary)]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[var(--foreground)]">Work with your financial data</h2>
              {fileData ? (
                <ProvenanceBadge origin="UPLOADED_FILE" timestamp={fileData.period} />
              ) : (
                <ProvenanceBadge origin="DEMO" timestamp="Upload a file to use your data" />
              )}
            </div>
            <p className="mt-1 max-w-3xl text-xs text-[var(--muted-foreground)]">
              Upload a CSV, Excel file, or text-based PDF financial statement to inspect its rows and calculate totals.
              PDF extraction is automatic but must be checked against the original. Your selected file stays available
              across Corporate Finance pages in this browser. Saving actuals requires authenticated private storage.
            </p>
          </div>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload financial file"}
          <input
            type="file"
            accept=".csv,.xlsx,.xls,.pdf,text/csv,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            onChange={handleUpload}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>

      {availableFiles.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="corporate-existing-file" className="text-xs font-medium text-[var(--muted-foreground)]">
            Or open an uploaded file
          </label>
          <select
            id="corporate-existing-file"
            value={fileData?.fileId ?? ""}
            onChange={(event) => handleSelectExistingFile(event.target.value)}
            disabled={loadingFiles}
            className="max-w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
          >
            <option value="">Select a file...</option>
            {availableFiles.map((file) => (
              <option key={file.id} value={file.id}>
                {file.originalFilename}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      {fileData ? (
        <>
          {fileData.warnings.length > 0 ? (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              {fileData.warnings.slice(0, 3).join(" ")}
            </div>
          ) : null}
          <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--secondary-surface)] p-4">
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Import mapping: the first column is saved as the line item, and each remaining column heading is saved as a reporting period. Verify the statement, currency, and source scale before saving.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-[11px] font-semibold text-[var(--muted-foreground)]">
                Save as
                <select
                  value={targetDestination}
                  onChange={(event) =>
                    setTargetDestination(
                      event.target.value as (typeof STATEMENT_DESTINATIONS)[number]["value"]
                    )
                  }
                  className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
                >
                  {STATEMENT_DESTINATIONS.map((destination) => (
                    <option key={destination.value} value={destination.value}>
                      {destination.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] font-semibold text-[var(--muted-foreground)]">
                Currency
                <input
                  value={importCurrency}
                  onChange={(event) => setImportCurrency(event.target.value.toUpperCase())}
                  maxLength={3}
                  autoCapitalize="characters"
                  className="mt-1 block w-full rounded-lg border border-[var(--border)] bg-[var(--input)] px-3 py-2 text-xs text-[var(--foreground)]"
                />
              </label>
              <label className="text-[11px] font-semibold text-[var(--muted-foreground)]">
                Source amount scale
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
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSaveStatement}
                disabled={
                  savingStatement ||
                  fileData.sourceMode !== "supabase" ||
                  fileData.rowCount > fileData.rows.length
                }
                className="rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingStatement ? "Saving statement..." : "Save statement to Corporate Finance"}
              </button>
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Storage: {fileData.sourceMode === "supabase" ? "Private Supabase" : "Temporary session memory"}
              </span>
            </div>
            {fileData.rowCount > fileData.rows.length ? (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                This preview is partial ({fileData.rows.length} of {fileData.rowCount} rows); partial imports are blocked.
              </p>
            ) : null}
            {saveNotice ? (
              <p role="status" className="text-xs text-[var(--foreground)]">{saveNotice}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[var(--foreground)]">{fileData.filename}</p>
              <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                {fileData.period} · {fileData.currency} · {fileData.rowCount.toLocaleString()} rows
                {fileData.rowCount > fileData.rows.length ? " (preview is limited to 200 rows)" : ""}
              </p>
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
                    <option key={sheet.name} value={sheet.name}>{sheet.name}</option>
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
              <p className="mt-1 text-lg font-semibold text-[var(--foreground)]">{fileData.rowCount.toLocaleString()}</p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <label htmlFor="corporate-amount-column" className="text-[11px] text-[var(--muted-foreground)]">
                {fileData.fileType === "pdf"
                  ? "Raw column sum (not a statement metric)"
                  : fileData.rowCount > fileData.rows.length
                    ? `Preview total (${fileData.rows.length} rows)`
                    : "Total this numeric column"}
              </label>
              <select
                id="corporate-amount-column"
                value={amountColumn}
                onChange={(event) => setAmountColumn(event.target.value)}
                className="mt-1 block max-w-full rounded border border-[var(--border)] bg-[var(--input)] px-2 py-1 text-xs text-[var(--foreground)]"
              >
                {fileData.headers.map((header) => (
                  <option key={header} value={header}>{header}</option>
                ))}
              </select>
              <p className="mt-1 truncate text-sm font-semibold text-[var(--foreground)]">
                {formatCurrency(total, fileData.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <p className="text-[11px] text-[var(--muted-foreground)]">Positive values in preview</p>
              <p className="mt-1 text-lg font-semibold text-[var(--positive)]">{positiveRows.toLocaleString()}</p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--secondary-surface)] p-3">
              <p className="text-[11px] text-[var(--muted-foreground)]">Negative values in preview</p>
              <p className="mt-1 text-lg font-semibold text-[var(--negative)]">{negativeRows.toLocaleString()}</p>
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
                    <th key={header} className="px-3 py-2 font-semibold">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredRows.slice(0, 50).map((row, index) => (
                  <tr key={`${fileData.fileId}-${index}`} className="text-[var(--foreground)]">
                    {fileData.headers.map((header) => (
                      <td key={header} className="max-w-xs truncate px-3 py-2">{String(row[header] ?? "—")}</td>
                    ))}
                  </tr>
                ))}
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={fileData.headers.length} className="px-3 py-6 text-center text-[var(--muted-foreground)]">
                      No rows match your filter.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--muted-foreground)]">
            Showing {Math.min(filteredRows.length, 50)} of {filteredRows.length.toLocaleString()} matching rows.
          </p>
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary-surface)] px-4 py-5 text-xs text-[var(--muted-foreground)]">
          No financial file is loaded. Upload a CSV, Excel workbook, or text-based PDF statement above to replace the demo-only sample with inspectable data.
        </div>
      )}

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
                  <th className="px-3 py-2 text-right font-semibold">Amount</th>
                  <th className="px-3 py-2 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {actuals.slice(0, 100).map((actual) => (
                  <tr key={actual.id} className="text-[var(--foreground)]">
                    <td className="px-3 py-2">{actual.statement_type.replace("corporate_", "").replace(/_/g, " ")}</td>
                    <td className="px-3 py-2">{actual.period_label}</td>
                    <td className="px-3 py-2">{actual.line_item}</td>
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
        {actuals.length > 100 ? (
          <p className="text-[11px] text-[var(--muted-foreground)]">Showing the 100 most recent values.</p>
        ) : null}
      </div>
    </section>
  );
}
