"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ACTIVE_DATASET_STORAGE_KEY,
  NOTES_STORAGE_KEY,
  SAVED_DATASETS_STORAGE_KEY,
  UNIT_MULTIPLIERS,
  autoDetectMapping,
  buildTrendAndMetrics,
  createDemoDataset,
  extractLinesFromPdfText,
  normalizePeriodAndDate,
  parseCsvText,
  parseFinancialNumber,
  runValidationAndReconciliation,
  transformMappedRows,
  type ColumnMapping,
  type CurrencyCode,
  type DataSourceKind,
  type DerivedMetricItem,
  type FinancialNote,
  type FinancialRow,
  type PeriodTrendPoint,
  type SavedDatasetRecord,
  type StatementKind,
  type UnitScale,
  type ValidationCheck,
} from "@/lib/corporate-finance/financialDataEngine";
import { ProvenanceBadge } from "@/components/ui/state-primitives";

interface RawSheet {
  name: string;
  headers: string[];
  rows: Record<string, unknown>[];
}

interface RawParsedSource {
  fileName: string;
  fileType: string;
  sheets: RawSheet[];
  activeSheetName: string;
  sourceUnitDefault: UnitScale;
  rawTextPreview?: string;
}

type ActiveTab = "overview" | "grid" | "mapping" | "validation" | "analytics" | "saved" | "notes";
type StatementFilter = "ALL" | StatementKind;

function formatAmount(amount: number, currency: CurrencyCode, unit: UnitScale): string {
  if (!Number.isFinite(amount)) return "ERR";
  const symbolMap: Record<CurrencyCode, string> = {
    USD: "$",
    KRW: "₩",
    EUR: "€",
    GBP: "£",
  };
  const unitSuffix: Record<UnitScale, string> = {
    units: "",
    thousands: "K",
    millions: "M",
  };
  const absFormatted = Math.abs(amount).toLocaleString(undefined, {
    minimumFractionDigits: Math.abs(amount) < 10 && amount % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  const sign = amount < 0 ? "-" : "";
  return `${sign}${symbolMap[currency]}${absFormatted}${unitSuffix[unit]}`;
}

export function FinancialDataWorkspace({ subpageSlug = "" }: { subpageSlug?: string }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [sourceKind, setSourceKind] = useState<DataSourceKind>("none");
  const [datasetName, setDatasetName] = useState<string>("No Active Financial Dataset");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [unit, setUnit] = useState<UnitScale>("thousands");
  const [rows, setRows] = useState<FinancialRow[]>([]);
  const [mismatches, setMismatches] = useState<{ rowId: string; rowNumber: number; reason: string }[]>([]);
  const [completenessPct, setCompletenessPct] = useState<number>(100);

  const [rawSource, setRawSource] = useState<RawParsedSource | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({
    period: "Period",
    statement: "Statement",
    lineItem: "Line Item",
    amount: "Amount",
    currency: "Currency",
    unit: "Unit",
  });

  const [statementFilter, setStatementFilter] = useState<StatementFilter>("ALL");
  const [periodFilter, setPeriodFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [hideSubtotals, setHideSubtotals] = useState<boolean>(false);
  const [onlyErrorsOrWarnings, setOnlyErrorsOrWarnings] = useState<boolean>(false);
  const [highlightedRowIds, setHighlightedRowIds] = useState<string[]>([]);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editAmountText, setEditAmountText] = useState<string>("");
  const [editLineItemText, setEditLineItemText] = useState<string>("");
  const [editPeriodText, setEditPeriodText] = useState<string>("");

  const [savedDatasets, setSavedDatasets] = useState<SavedDatasetRecord[]>([]);
  const [notes, setNotes] = useState<FinancialNote[]>([]);
  const [noteInput, setNoteInput] = useState<string>("");
  const [notePeriod, setNotePeriod] = useState<string>("");
  const [noteLineItem, setNoteLineItem] = useState<string>("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Start by uploading a file (CSV, XLSX, XLS, PDF, or JSON) or loading Orbistone sample data."
  );
  const [isAccountSignedIn, setIsAccountSignedIn] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.authenticated) {
          setIsAccountSignedIn(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const persistActiveDataset = (
    nextRows: FinancialRow[],
    nextName: string,
    nextSourceKind: DataSourceKind,
    nextCurrency: CurrencyCode,
    nextUnit: UnitScale,
    id = "active-session-dataset"
  ) => {
    const periods = Array.from(new Set(nextRows.map((r) => r.period).filter((p) => p !== "UNSPECIFIED")));
    const validation = runValidationAndReconciliation(nextRows, mismatches);
    const payload: SavedDatasetRecord = {
      id,
      name: nextName,
      sourceKind: nextSourceKind,
      currency: nextCurrency,
      unit: nextUnit,
      periods,
      rowCount: nextRows.length,
      qualityScore: validation.score,
      isVerified: validation.errorsCount === 0 && validation.score >= 80,
      savedAt: new Date().toISOString(),
      storageMode: isAccountSignedIn ? "account" : "localStorage",
      rows: nextRows,
    };
    try {
      window.localStorage.setItem(ACTIVE_DATASET_STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  };

  useEffect(() => {
    try {
      const savedRaw = window.localStorage.getItem(SAVED_DATASETS_STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (Array.isArray(parsed)) setSavedDatasets(parsed);
      }
      const notesRaw = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (notesRaw) {
        const parsedNotes = JSON.parse(notesRaw);
        if (Array.isArray(parsedNotes)) setNotes(parsedNotes);
      }
      const activeRaw = window.localStorage.getItem(ACTIVE_DATASET_STORAGE_KEY);
      if (activeRaw) {
        const active: SavedDatasetRecord = JSON.parse(activeRaw);
        if (Array.isArray(active.rows) && active.rows.length > 0) {
          setRows(active.rows);
          setDatasetName(active.name);
          setSourceKind(active.sourceKind || "uploaded");
          setCurrency(active.currency || "USD");
          setUnit(active.unit || "thousands");
          setStatusMessage(`Restored active dataset "${active.name}" (${active.rows.length} rows).`);
        }
      }
    } catch {}
  }, []);

  const validationReport = useMemo(
    () => runValidationAndReconciliation(rows, mismatches),
    [rows, mismatches]
  );

  const { trend, metrics } = useMemo<{ trend: PeriodTrendPoint[]; metrics: DerivedMetricItem[] }>(
    () => buildTrendAndMetrics(rows),
    [rows]
  );

  const offendingSet = useMemo(() => {
    const s = new Set<string>();
    for (const c of validationReport.checks) {
      if (c.status !== "pass") {
        for (const id of c.offendingRowIds) s.add(id);
      }
    }
    return s;
  }, [validationReport]);

  const availablePeriods = useMemo(
    () => Array.from(new Set(rows.map((r) => r.period).filter(Boolean))),
    [rows]
  );

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      if (statementFilter !== "ALL" && r.statement !== statementFilter) return false;
      if (periodFilter !== "ALL" && r.period !== periodFilter) return false;
      if (hideSubtotals && r.isSubtotal) return false;
      if (onlyErrorsOrWarnings && !offendingSet.has(r.id) && Number.isFinite(r.amount)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${r.lineItem} ${r.period} ${r.statement} ${r.rawAmountText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, statementFilter, periodFilter, hideSubtotals, onlyErrorsOrWarnings, offendingSet, searchQuery]);

  const applyTransformation = (
    sheets: RawSheet[],
    sheetName: string,
    nextMapping: ColumnMapping,
    nextCurrency: CurrencyCode,
    nextUnit: UnitScale,
    sourceUnitDefault: UnitScale,
    fileLabel: string,
    nextSourceKind: DataSourceKind
  ) => {
    const sheet = sheets.find((s) => s.name === sheetName) ?? sheets[0];
    if (!sheet) return;
    const { rows: mappedRows, completenessPct: pct, mismatches: mm } = transformMappedRows({
      rawRows: sheet.rows,
      mapping: nextMapping,
      targetCurrency: nextCurrency,
      targetUnit: nextUnit,
      sourceUnitDefault,
    });
    setRows(mappedRows);
    setCompletenessPct(pct);
    setMismatches(mm);
    setDatasetName(fileLabel);
    setSourceKind(nextSourceKind);
    setHighlightedRowIds([]);
    persistActiveDataset(mappedRows, fileLabel, nextSourceKind, nextCurrency, nextUnit);
    setStatusMessage(
      `Loaded "${fileLabel}" (${sheet.name}): ${mappedRows.length} rows normalized to ${nextCurrency} (${nextUnit}).`
    );
  };

  const handleFileSelected = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const ext = lowerName.split(".").pop() ?? "";
    if (!["csv", "xlsx", "xls", "pdf", "json"].includes(ext)) {
      setStatusMessage(`Unsupported file format ".${ext}". Please upload CSV, XLSX, XLS, PDF, or JSON.`);
      return;
    }

    try {
      if (ext === "csv") {
        const text = await file.text();
        const parsed = parseCsvText(text);
        if (parsed.rows.length === 0) {
          setStatusMessage(`Could not parse tabular rows from "${file.name}".`);
          return;
        }
        const detected = autoDetectMapping(parsed.headers);
        setMapping(detected);
        const sheets: RawSheet[] = [{ name: "CSV_Sheet1", headers: parsed.headers, rows: parsed.rows }];
        setRawSource({
          fileName: file.name,
          fileType: "CSV",
          sheets,
          activeSheetName: "CSV_Sheet1",
          sourceUnitDefault: unit,
        });
        applyTransformation(sheets, "CSV_Sheet1", detected, currency, unit, unit, file.name, "uploaded");
        return;
      }

      if (ext === "json") {
        const text = await file.text();
        const json = JSON.parse(text);
        const rawArr: unknown[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.rows)
            ? json.rows
            : Array.isArray(json?.data)
              ? json.data
              : [];
        const arr = rawArr.filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" && item !== null && !Array.isArray(item)
        );
        if (arr.length === 0) {
          setStatusMessage(`JSON file "${file.name}" must contain an array of financial row objects.`);
          return;
        }
        const headers: string[] = Array.from(new Set(arr.flatMap((item) => Object.keys(item))));
        const detected = autoDetectMapping(headers);
        setMapping(detected);
        const sheets: RawSheet[] = [{ name: "JSON_Data", headers, rows: arr }];
        setRawSource({
          fileName: file.name,
          fileType: "JSON",
          sheets,
          activeSheetName: "JSON_Data",
          sourceUnitDefault: unit,
        });
        applyTransformation(sheets, "JSON_Data", detected, currency, unit, unit, file.name, "uploaded");
        return;
      }

      if (ext === "xlsx" || ext === "xls") {
        const buf = await file.arrayBuffer();
        const importer = new Function("m", "return import(m)") as (m: string) => Promise<{
          read?: (data: ArrayBuffer, opts: { type: "array" }) => {
            SheetNames: string[];
            Sheets: Record<string, unknown>;
          };
          utils?: {
            sheet_to_json: (ws: unknown, opts: { defval: string }) => unknown[];
          };
        }>;
        const xlsxModule = await importer("xlsx").catch(() => null);
        if (!xlsxModule?.read || !xlsxModule?.utils) {
          setStatusMessage(
            "Excel parser package (xlsx) is not installed in this environment. Export to CSV or JSON to import."
          );
          return;
        }
        const wb = xlsxModule.read(buf, { type: "array" });
        const sheets: RawSheet[] = wb.SheetNames
          .map((name: string) => {
            const ws = wb.Sheets[name];
            const rawJson = xlsxModule.utils!.sheet_to_json(ws, { defval: "" });
            const objRows = rawJson.filter(
              (r): r is Record<string, unknown> =>
                typeof r === "object" && r !== null && !Array.isArray(r)
            );
            const headers: string[] =
              objRows.length > 0 ? Object.keys(objRows[0]) : ["Period", "Statement", "Line Item", "Amount"];
            return { name, headers, rows: objRows };
          })
          .filter((s: RawSheet) => s.rows.length > 0);

        if (sheets.length === 0) {
          setStatusMessage(`Workbook "${file.name}" has no non-empty sheets.`);
          return;
        }
        const detected = autoDetectMapping(sheets[0].headers);
        setMapping(detected);
        setRawSource({
          fileName: file.name,
          fileType: ext.toUpperCase(),
          sheets,
          activeSheetName: sheets[0].name,
          sourceUnitDefault: unit,
        });
        applyTransformation(sheets, sheets[0].name, detected, currency, unit, unit, file.name, "uploaded");
        return;
      }

      if (ext === "pdf") {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const decoder = new TextDecoder("latin1");
        const rawLatin = decoder.decode(bytes);
        const textChunks = Array.from(rawLatin.matchAll(/\(([^()]{3,120})\)/g)).map((m) => m[1]);
        const combinedText = textChunks.join("\n");
        const extracted = extractLinesFromPdfText(combinedText);
        if (extracted.rows.length === 0) {
          setStatusMessage(
            `Parsed "${file.name}" PDF container, but no numeric statement lines were auto-detected. You can switch to Sample Data or inspect raw text.`
          );
          return;
        }
        const detected = autoDetectMapping(extracted.headers);
        setMapping(detected);
        const sheets: RawSheet[] = [{ name: "PDF_Extracted", headers: extracted.headers, rows: extracted.rows }];
        setRawSource({
          fileName: file.name,
          fileType: "PDF",
          sheets,
          activeSheetName: "PDF_Extracted",
          sourceUnitDefault: unit,
          rawTextPreview: combinedText.slice(0, 1200),
        });
        applyTransformation(sheets, "PDF_Extracted", detected, currency, unit, unit, file.name, "uploaded");
      }
    } catch (err) {
      setStatusMessage(
        `Failed to parse "${file.name}": ${err instanceof Error ? err.message : "Unknown error"}`
      );
    }
  };

  const handleLoadDemo = () => {
    const demo = createDemoDataset();
    setRows(demo.rows);
    setDatasetName(demo.name);
    setSourceKind("demo");
    setCurrency(demo.currency);
    setUnit(demo.unit);
    setMismatches([]);
    setCompletenessPct(100);
    setHighlightedRowIds([]);
    persistActiveDataset(demo.rows, demo.name, "demo", demo.currency, demo.unit, demo.id);
    setStatusMessage(`Loaded demo dataset "${demo.name}" (${demo.rows.length} rows).`);
  };

  const handleUnitOrCurrencyChange = (nextCurrency: CurrencyCode, nextUnit: UnitScale) => {
    const factor = UNIT_MULTIPLIERS[unit] / UNIT_MULTIPLIERS[nextUnit];
    const scaledRows = rows.map((r) => ({
      ...r,
      currency: nextCurrency,
      unit: nextUnit,
      amount: Number.isFinite(r.amount) ? r.amount * factor : r.amount,
    }));
    setCurrency(nextCurrency);
    setUnit(nextUnit);
    setRows(scaledRows);
    if (rows.length > 0) {
      persistActiveDataset(scaledRows, datasetName, sourceKind, nextCurrency, nextUnit);
    }
  };

  const handleSaveDataset = () => {
    if (rows.length === 0) return;
    const record: SavedDatasetRecord = {
      id: `ds-${Date.now()}`,
      name:
        datasetName === "No Active Financial Dataset"
          ? `Dataset ${new Date().toISOString().slice(0, 10)}`
          : datasetName,
      sourceKind: sourceKind === "none" ? "uploaded" : sourceKind,
      currency,
      unit,
      periods: availablePeriods,
      rowCount: rows.length,
      qualityScore: validationReport.score,
      isVerified: validationReport.errorsCount === 0 && validationReport.score >= 80,
      savedAt: new Date().toISOString(),
      storageMode: isAccountSignedIn ? "account" : "localStorage",
      rows,
    };
    const nextList = [record, ...savedDatasets];
    setSavedDatasets(nextList);
    try {
      window.localStorage.setItem(SAVED_DATASETS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
    persistActiveDataset(rows, record.name, record.sourceKind, currency, unit, record.id);
    setStatusMessage(`Saved "${record.name}" (${record.storageMode}).`);
  };

  const handleLoadSavedDataset = (record: SavedDatasetRecord) => {
    setRows(record.rows);
    setDatasetName(record.name);
    setSourceKind(record.sourceKind);
    setCurrency(record.currency);
    setUnit(record.unit);
    setHighlightedRowIds([]);
    persistActiveDataset(record.rows, record.name, record.sourceKind, record.currency, record.unit, record.id);
    setStatusMessage(`Loaded saved dataset "${record.name}".`);
    setActiveTab("overview");
  };

  const handleDeleteSavedDataset = (id: string) => {
    const nextList = savedDatasets.filter((d) => d.id !== id);
    setSavedDatasets(nextList);
    try {
      window.localStorage.setItem(SAVED_DATASETS_STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;

    let nextNotes: FinancialNote[];
    if (editingNoteId) {
      nextNotes = notes.map((n) =>
        n.id === editingNoteId
          ? {
              ...n,
              text: trimmed,
              period: notePeriod.trim() || undefined,
              lineItem: noteLineItem.trim() || undefined,
              updatedAt: new Date().toISOString(),
            }
          : n
      );
      setEditingNoteId(null);
    } else {
      const created: FinancialNote = {
        id: `note-${Date.now()}`,
        text: trimmed,
        period: notePeriod.trim() || undefined,
        lineItem: noteLineItem.trim() || undefined,
        createdAt: new Date().toISOString(),
        storageMode: isAccountSignedIn ? "account" : "localStorage",
      };
      nextNotes = [created, ...notes];
    }

    setNotes(nextNotes);
    setNoteInput("");
    setNotePeriod("");
    setNoteLineItem("");
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(nextNotes));
    } catch {}
  };

  const handleDeleteNote = (id: string) => {
    const nextNotes = notes.filter((n) => n.id !== id);
    setNotes(nextNotes);
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(nextNotes));
    } catch {}
  };

  const startEditRow = (row: FinancialRow) => {
    setEditingRowId(row.id);
    setEditAmountText(Number.isFinite(row.amount) ? String(row.amount) : row.rawAmountText);
    setEditLineItemText(row.lineItem);
    setEditPeriodText(row.period);
  };

  const commitEditRow = (rowId: string) => {
    const parsed = parseFinancialNumber(editAmountText);
    const { period, asOfDate } = normalizePeriodAndDate(editPeriodText);
    const nextRows = rows.map((r) => {
      if (r.id !== rowId) return r;
      const nextAmt = parsed.value !== null ? parsed.value : Number.NaN;
      return {
        ...r,
        period,
        asOfDate,
        lineItem: editLineItemText.trim() || r.lineItem,
        amount: nextAmt,
        rawAmountText: editAmountText,
      };
    });
    setRows(nextRows);
    setEditingRowId(null);
    persistActiveDataset(nextRows, datasetName, sourceKind, currency, unit);
  };

  const jumpToRows = (rowIds: string[]) => {
    setHighlightedRowIds(rowIds);
    setActiveTab("grid");
  };

  const latestTrend = trend[trend.length - 1];
  const maxRevenue = Math.max(1, ...trend.map((t: PeriodTrendPoint) => Math.abs(t.revenue)));
  const maxCash = Math.max(
    1,
    ...trend.map((t: PeriodTrendPoint) => Math.max(Math.abs(t.operatingCashFlow), Math.abs(t.cashBalance)))
  );

  const tabItems: { id: ActiveTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "grid", label: `Statement Grid (${filteredRows.length})` },
    { id: "mapping", label: "Column Mapping" },
    { id: "validation", label: `Validation & Checks (${validationReport.errorsCount} err)` },
    { id: "analytics", label: "Charts & Metrics" },
    { id: "saved", label: `Saved Datasets (${savedDatasets.length})` },
    { id: "notes", label: `Notes (${notes.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Active Dataset:
          </span>
          <span className="text-sm font-semibold text-[var(--text-primary)]">{datasetName}</span>
          {sourceKind === "demo" && <ProvenanceBadge origin="Orbistone Sample Data" />}
          {sourceKind === "uploaded" && (
            <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
              Uploaded File
            </span>
          )}
          {sourceKind === "none" && (
            <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-400">
              No Dataset Loaded
            </span>
          )}
          {subpageSlug && (
            <span className="text-xs text-[var(--text-muted)]">· Sub-view: {subpageSlug}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span>Currency</span>
            <select
              aria-label="Workspace Currency"
              value={currency}
              onChange={(e) => handleUnitOrCurrencyChange(e.target.value as CurrencyCode, unit)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value="USD">USD ($)</option>
              <option value="KRW">KRW (₩)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span>Unit</span>
            <select
              aria-label="Workspace Unit"
              value={unit}
              onChange={(e) => handleUnitOrCurrencyChange(currency, e.target.value as UnitScale)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-xs text-[var(--text-primary)]"
            >
              <option value="units">Units</option>
              <option value="thousands">Thousands (K)</option>
              <option value="millions">Millions (M)</option>
            </select>
          </label>
          <button
            type="button"
            onClick={handleSaveDataset}
            disabled={rows.length === 0}
            className="rounded-lg bg-[#2563EB] px-3 py-1.5 font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Save Dataset
          </button>
          <Link
            href="/corporate-finance/budgeting"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-medium text-[var(--text-primary)] hover:border-[#2563EB]"
          >
            Open Budgeting →
          </Link>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) void handleFileSelected(dropped);
        }}
        className={`rounded-2xl border-2 border-dashed p-5 transition ${
          isDragging
            ? "border-[#2563EB] bg-blue-500/10"
            : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Ingest Financial Statements (CSV, XLSX, XLS, PDF, JSON)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">{statusMessage}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls,.pdf,.json"
              aria-label="Upload financial statement file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileSelected(f);
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Choose File
            </button>
            <button
              type="button"
              onClick={handleLoadDemo}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#2563EB]"
            >
              Load Sample Data
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">Data Completeness</div>
          <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{completenessPct}%</div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            {rows.length} rows across {availablePeriods.length || 0} period(s)
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">Validation & Quality Score</div>
          <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{validationReport.score} / 100</div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            {validationReport.errorsCount} error(s), {validationReport.warningsCount} warning(s)
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            Latest Revenue ({latestTrend?.period ?? "N/A"})
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {latestTrend ? formatAmount(latestTrend.revenue, currency, unit) : "—"}
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            Net Income: {latestTrend ? formatAmount(latestTrend.netIncome, currency, unit) : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            Operating Cash Flow ({latestTrend?.period ?? "N/A"})
          </div>
          <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {latestTrend ? formatAmount(latestTrend.operatingCashFlow, currency, unit) : "—"}
          </div>
          <div className="mt-1 text-xs text-[var(--text-secondary)]">
            Cash Balance: {latestTrend ? formatAmount(latestTrend.cashBalance, currency, unit) : "—"}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-2">
        {tabItems.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeTab === tab.id
                ? "bg-[#2563EB] text-white"
                : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {rows.length === 0 && activeTab !== "saved" && activeTab !== "notes" && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No financial statement rows are loaded yet.
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Upload a CSV, Excel (XLSX/XLS), PDF, or JSON file above, or click &ldquo;Load Sample Data&rdquo; to explore validation, charts, and metrics.
          </p>
        </div>
      )}

      {rows.length > 0 && activeTab === "overview" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Validation & Statement Reconciliation
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("validation")}
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Inspect full check breakdown →
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">{validationReport.formulaExplanation}</p>
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {validationReport.checks.map((chk: ValidationCheck) => (
                <div
                  key={chk.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">{chk.name}</div>
                    <div className="mt-0.5 text-xs text-[var(--text-secondary)]">{chk.detail}</div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        chk.status === "pass"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : chk.status === "warn"
                            ? "bg-amber-500/15 text-amber-400"
                            : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {chk.status}
                    </span>
                    {chk.offendingRowIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => jumpToRows(chk.offendingRowIds)}
                        className="text-[11px] font-medium text-[#2563EB] hover:underline"
                      >
                        Inspect rows ({chk.offendingRowNumbers.join(", ")})
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Trend Analytics & Traceable Metrics
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("analytics")}
                className="text-xs font-medium text-[#2563EB] hover:underline"
              >
                Open full charts & formulas →
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {metrics.slice(0, 4).map((m: DerivedMetricItem) => (
                <div
                  key={m.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3"
                >
                  <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
                  <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{m.valueText}</div>
                  <div className="mt-1 text-[11px] text-[var(--text-secondary)]">{m.formula}</div>
                  {m.sourceRowIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => jumpToRows(m.sourceRowIds)}
                      className="mt-1.5 text-[11px] font-medium text-[#2563EB] hover:underline"
                    >
                      Source rows ({m.sourceSummary}) →
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {rows.length > 0 && activeTab === "grid" && (
        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {(["ALL", "IS", "BS", "CF"] as StatementFilter[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatementFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    statementFilter === st
                      ? "bg-[#2563EB] text-white"
                      : "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                  }`}
                >
                  {st === "ALL" ? "All Statements" : st}
                </button>
              ))}
              <select
                aria-label="Filter by Period"
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-xs text-[var(--text-primary)]"
              >
                <option value="ALL">All Periods</option>
                {availablePeriods.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search line item..."
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={hideSubtotals}
                  onChange={(e) => setHideSubtotals(e.target.checked)}
                />
                <span>Hide subtotals</span>
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={onlyErrorsOrWarnings}
                  onChange={(e) => setOnlyErrorsOrWarnings(e.target.checked)}
                />
                <span>Only issues</span>
              </label>
              {highlightedRowIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHighlightedRowIds([])}
                  className="text-[#2563EB] hover:underline"
                >
                  Clear highlight ({highlightedRowIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 pr-3">Period</th>
                  <th className="py-2 pr-3">As-Of Date</th>
                  <th className="py-2 pr-3">Stmt</th>
                  <th className="py-2 pr-3">Line Item</th>
                  <th className="py-2 pr-3 text-right">Amount ({currency}, {unit})</th>
                  <th className="py-2 pr-2">Flags</th>
                  <th className="py-2 text-right">Edit</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((r) => {
                  const isHighlighted = highlightedRowIds.includes(r.id);
                  const isOffending = offendingSet.has(r.id) || !Number.isFinite(r.amount);
                  const isEditing = editingRowId === r.id;

                  return (
                    <tr
                      key={r.id}
                      className={`border-b border-[var(--border-subtle)]/60 ${
                        isHighlighted
                          ? "bg-blue-500/15"
                          : isOffending
                            ? "bg-red-500/10"
                            : r.isSubtotal
                              ? "bg-[var(--bg-muted)]/60 font-medium"
                              : ""
                      }`}
                    >
                      <td className="py-2 pr-2 text-[var(--text-muted)]">{r.rowNumber}</td>
                      <td className="py-2 pr-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editPeriodText}
                            onChange={(e) => setEditPeriodText(e.target.value)}
                            className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-xs"
                          />
                        ) : (
                          r.period
                        )}
                      </td>
                      <td className="py-2 pr-3 text-[var(--text-muted)]">{r.asOfDate}</td>
                      <td className="py-2 pr-3">{r.statement}</td>
                      <td className="py-2 pr-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editLineItemText}
                            onChange={(e) => setEditLineItemText(e.target.value)}
                            className="w-44 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-xs"
                          />
                        ) : (
                          <>
                            <span>{r.lineItem}</span>
                            {r.isSubtotal && (
                              <span className="ml-1.5 rounded bg-blue-500/15 px-1.5 py-0.5 text-[10px] text-blue-400">
                                Subtotal
                              </span>
                            )}
                          </>
                        )}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editAmountText}
                            onChange={(e) => setEditAmountText(e.target.value)}
                            className="w-28 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-right text-xs"
                          />
                        ) : Number.isFinite(r.amount) ? (
                          formatAmount(r.amount, currency, unit)
                        ) : (
                          <span className="text-red-400">Invalid ({r.rawAmountText || "blank"})</span>
                        )}
                      </td>
                      <td className="py-2 pr-2">
                        {r.lowConfidence && (
                          <span
                            title={r.confidenceReason}
                            className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-400"
                          >
                            Low conf
                          </span>
                        )}
                        {isOffending && (
                          <span className="ml-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] text-red-400">
                            Check
                          </span>
                        )}
                      </td>
                      <td className="py-2 text-right">
                        {isEditing ? (
                          <button
                            type="button"
                            onClick={() => commitEditRow(r.id)}
                            className="rounded bg-[#2563EB] px-2 py-0.5 text-[11px] font-medium text-white"
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditRow(r)}
                            className="text-[11px] font-medium text-[#2563EB] hover:underline"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "mapping" && (
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Column & Sheet Mapping
          </h3>
          {!rawSource ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Upload a CSV, Excel, JSON, or PDF file to configure source columns and sheet selection.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs text-[var(--text-secondary)]">
                  <span>Sheet</span>
                  <select
                    value={rawSource.activeSheetName}
                    onChange={(e) => {
                      const nextSheet = e.target.value;
                      const found = rawSource.sheets.find((s) => s.name === nextSheet);
                      const detected = found ? autoDetectMapping(found.headers) : mapping;
                      setRawSource({ ...rawSource, activeSheetName: nextSheet });
                      setMapping(detected);
                      applyTransformation(
                        rawSource.sheets,
                        nextSheet,
                        detected,
                        currency,
                        unit,
                        rawSource.sourceUnitDefault,
                        rawSource.fileName,
                        "uploaded"
                      );
                    }}
                    className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                  >
                    {rawSource.sheets.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name} ({s.rows.length} rows)
                      </option>
                    ))}
                  </select>
                </label>

                {(
                  [
                    ["period", "Period Column"],
                    ["statement", "Statement Column"],
                    ["lineItem", "Line Item Column"],
                    ["amount", "Amount Column"],
                  ] as const
                ).map(([fieldKey, labelText]) => {
                  const activeSheet =
                    rawSource.sheets.find((s) => s.name === rawSource.activeSheetName) ?? rawSource.sheets[0];
                  return (
                    <label key={fieldKey} className="text-xs text-[var(--text-secondary)]">
                      <span>{labelText}</span>
                      <select
                        value={mapping[fieldKey]}
                        onChange={(e) => {
                          const nextMap = { ...mapping, [fieldKey]: e.target.value };
                          setMapping(nextMap);
                          applyTransformation(
                            rawSource.sheets,
                            rawSource.activeSheetName,
                            nextMap,
                            currency,
                            unit,
                            rawSource.sourceUnitDefault,
                            rawSource.fileName,
                            "uploaded"
                          );
                        }}
                        className="mt-1 block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                      >
                        {activeSheet.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                })}
              </div>
              {rawSource.rawTextPreview && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Extracted PDF Text Preview
                  </div>
                  <pre className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-[var(--text-secondary)]">
                    {rawSource.rawTextPreview}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTab === "validation" && (
        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Reconciliation & Quality Checks (Score: {validationReport.score} / 100)
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">{validationReport.formulaExplanation}</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {validationReport.checks.map((c: ValidationCheck) => (
              <div
                key={c.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {c.name} (Weight: {c.weight})
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      c.status === "pass"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : c.status === "warn"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{c.detail}</p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">Rule: {c.formulaNote}</p>
                {c.offendingRowIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => jumpToRows(c.offendingRowIds)}
                    className="mt-2 text-xs font-medium text-[#2563EB] hover:underline"
                  >
                    Highlight offending rows ({c.offendingRowNumbers.join(", ")}) in Statement Grid →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Revenue vs. Net Income by Period
              </h3>
              <div className="mt-4 space-y-3">
                {trend.map((pt: PeriodTrendPoint) => {
                  const revPct = Math.min(100, Math.round((Math.abs(pt.revenue) / maxRevenue) * 100));
                  const niPct = Math.min(100, Math.round((Math.abs(pt.netIncome) / maxRevenue) * 100));
                  return (
                    <div key={pt.period} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)]">
                          {pt.period} ({pt.asOfDate})
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          Rev: {formatAmount(pt.revenue, currency, unit)} · NI:{" "}
                          {formatAmount(pt.netIncome, currency, unit)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div className="h-full bg-[#2563EB]" style={{ width: `${revPct}%` }} />
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div className="h-full bg-emerald-500" style={{ width: `${niPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Operating Cash Flow vs. Cash Balance
              </h3>
              <div className="mt-4 space-y-3">
                {trend.map((pt: PeriodTrendPoint) => {
                  const ocfPct = Math.min(100, Math.round((Math.abs(pt.operatingCashFlow) / maxCash) * 100));
                  const cashPct = Math.min(100, Math.round((Math.abs(pt.cashBalance) / maxCash) * 100));
                  return (
                    <div key={pt.period} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)]">{pt.period}</span>
                        <span className="text-[var(--text-secondary)]">
                          OCF: {formatAmount(pt.operatingCashFlow, currency, unit)} · Cash:{" "}
                          {formatAmount(pt.cashBalance, currency, unit)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div className="h-full bg-cyan-500" style={{ width: `${ocfPct}%` }} />
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                        <div className="h-full bg-indigo-500" style={{ width: `${cashPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Derived Financial Metrics & Source Traceability
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
              {metrics.map((m: DerivedMetricItem) => (
                <div
                  key={m.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3"
                >
                  <div className="text-xs font-medium text-[var(--text-muted)]">{m.label}</div>
                  <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">{m.valueText}</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">{m.formula}</div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">{m.sourceSummary}</div>
                  {m.sourceRowIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => jumpToRows(m.sourceRowIds)}
                      className="mt-2 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Inspect source rows →
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "saved" && (
        <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Saved Datasets</h3>
            <button
              type="button"
              onClick={handleSaveDataset}
              disabled={rows.length === 0}
              className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
            >
              Save Current Dataset
            </button>
          </div>
          {savedDatasets.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              No saved datasets yet. Click &ldquo;Save Dataset&rdquo; to store the active dataset.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {savedDatasets.map((ds) => (
                <div key={ds.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">{ds.name}</span>
                      <span className="rounded bg-[var(--bg-muted)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                        {ds.storageMode}
                      </span>
                      {ds.isVerified && (
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                          Verified ({ds.qualityScore})
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {ds.rowCount} rows · {ds.currency} ({ds.unit}) · Periods: {ds.periods.join(", ") || "N/A"} ·
                      Saved {new Date(ds.savedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadSavedDataset(ds)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[#2563EB]"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedDataset(ds.id)}
                      className="rounded-lg border border-red-500/30 px-2.5 py-1 text-xs font-medium text-red-400 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "notes" && (
        <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Analyst Notes & Audit Annotations
          </h3>
          <form onSubmit={handleSaveNote} className="grid grid-cols-1 gap-2.5 sm:grid-cols-6">
            <input
              type="text"
              aria-label="Note text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Write a note about a period, line item, or reconciliation..."
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs text-[var(--text-primary)] sm:col-span-3"
            />
            <input
              type="text"
              aria-label="Note period"
              value={notePeriod}
              onChange={(e) => setNotePeriod(e.target.value)}
              placeholder="Period (e.g., 2024-Q2)"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
            <input
              type="text"
              aria-label="Note line item"
              value={noteLineItem}
              onChange={(e) => setNoteLineItem(e.target.value)}
              placeholder="Line item (optional)"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs text-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              {editingNoteId ? "Update Note" : "Save Note"}
            </button>
          </form>

          {notes.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No notes recorded yet.</p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {notes.map((n) => (
                <div key={n.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-[var(--text-primary)]">{n.text}</p>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {n.period ? `Period: ${n.period} · ` : ""}
                      {n.lineItem ? `Line: ${n.lineItem} · ` : ""}
                      {n.storageMode} · {new Date(n.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(n.id);
                        setNoteInput(n.text);
                        setNotePeriod(n.period ?? "");
                        setNoteLineItem(n.lineItem ?? "");
                      }}
                      className="text-[#2563EB] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(n.id)}
                      className="text-red-400 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
