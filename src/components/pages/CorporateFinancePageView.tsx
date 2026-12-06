"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { parseFinancialUploadFile } from "@/lib/corporate-finance/fileParser";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { Badge } from "@/components/ui/Badge";
import {
  ACTIVE_DATASET_STORAGE_KEY,
  analyzeDatasetIntelligence,
  applyAiCommandToRows,
  autoDetectMapping,
  buildIndustrySampleRows,
  classifyWorkbookSheet,
  extractLinesFromPdfText,
  normalizeMessyMatrixToRows,
  parseCsvText,
  runValidationAndReconciliation,
  transformMappedRows,
  type CurrencyCode,
  type DataSourceKind,
  type FinancialRow,
  type IndustryKind,
  type SavedDatasetRecord,
  type SheetClassification,
  type UnitScale,
} from "@/lib/corporate-finance/financialDataEngine";

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  USD: "$",
  KRW: "₩",
  EUR: "€",
  GBP: "£",
};

function formatCompactAmount(amount: number, currency: CurrencyCode, unit: UnitScale): string {
  const sym = CURRENCY_SYMBOL[currency] ?? "$";
  const multiplier = unit === "millions" ? 1_000_000 : unit === "thousands" ? 1_000 : 1;
  const full = amount * multiplier;
  const abs = Math.abs(full);
  const sign = full < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${sym}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}${sym}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}${sym}${(abs / 1_000).toFixed(1)}K`;
  return `${sign}${sym}${abs.toFixed(0)}`;
}


export function CorporateFinancePageView() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rows, setRows] = useState<FinancialRow[]>([]);
  const [datasetName, setDatasetName] = useState<string>("");
  const [sourceKind, setSourceKind] = useState<DataSourceKind>("none");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [unit, setUnit] = useState<UnitScale>("thousands");
  const [sheetSections, setSheetSections] = useState<SheetClassification[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [aiHistory, setAiHistory] = useState<{ role: "user" | "assistant"; text: string; updated?: boolean }[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ACTIVE_DATASET_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as SavedDatasetRecord;
      if (parsed && Array.isArray(parsed.rows) && parsed.rows.length > 0 && parsed.sourceKind !== "none") {
        setRows(parsed.rows);
        setDatasetName(parsed.name || "Uploaded Financial Dataset");
        setSourceKind(parsed.sourceKind || "uploaded");
        setCurrency(parsed.currency || "USD");
        setUnit(parsed.unit || "thousands");
      }
    } catch {
      // Ignore storage parse issues
    }
  }, []);

  const persistActiveDataset = (
    nextRows: FinancialRow[],
    nextName: string,
    nextKind: DataSourceKind,
    nextCurrency: CurrencyCode,
    nextUnit: UnitScale
  ) => {
    const periods = Array.from(new Set(nextRows.map((r) => r.period))).sort();
    const report = runValidationAndReconciliation(nextRows);
    const record: SavedDatasetRecord = {
      id: `active-${Date.now()}`,
      name: nextName,
      sourceKind: nextKind,
      currency: nextCurrency,
      unit: nextUnit,
      periods,
      rowCount: nextRows.length,
      qualityScore: report.score,
      isVerified: report.errorsCount === 0,
      savedAt: new Date().toISOString(),
      storageMode: "localStorage",
      rows: nextRows,
    };
    try {
      window.localStorage.setItem(ACTIVE_DATASET_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore quota errors
    }
  };

  const handleLoadIndustrySample = (industry: IndustryKind) => {
    const sample = buildIndustrySampleRows(industry);
    setRows(sample.rows);
    setDatasetName(sample.name);
    setSourceKind("demo");
    setCurrency(sample.currency);
    setUnit(sample.unit);
    setSheetSections([
      {
        rawName: "Consolidated_Schedule",
        smartTitle: `${industry} P&L, Cash Flow & Cost Structure`,
        targetRoute: "/corporate-finance/profitability-analysis",
        targetLabel: "Open Profitability",
        detectedIndustry: industry,
        summary: "Multi-period revenue, direct costs, operating expenses, and cash liquidity.",
        rowCount: sample.rows.length,
      },
    ]);
    persistActiveDataset(sample.rows, sample.name, "demo", sample.currency, sample.unit);
    setStatusMessage(`Loaded ${industry} sample dataset (${sample.rows.length} rows).`);
    setAiHistory([]);
  };

  const handleClearDataset = () => {
    setRows([]);
    setDatasetName("");
    setSourceKind("none");
    setSheetSections([]);
    setStatusMessage("");
    setAiHistory([]);
    try {
      window.localStorage.removeItem(ACTIVE_DATASET_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      const parsed = await parseFinancialUploadFile(file, currency, unit);
      const combinedRows = parsed.rows;
      const classifications = parsed.sheets.map((s) => s.classification);

      if (combinedRows.length === 0) {
        setStatusMessage(
          `Parsed "${file.name}", but no numeric financial line items were found. Check that the file contains numeric amounts.`
        );
        return;
      }

      setRows(combinedRows);
      setDatasetName(file.name);
      setSourceKind("uploaded");
      setSheetSections(classifications);
      setAiHistory([]);
      persistActiveDataset(combinedRows, file.name, "uploaded", currency, unit);
      setStatusMessage(
        `Analyzed "${file.name}": ${combinedRows.length} normalized financial rows across ${classifications.length} section(s).`
      );
    } catch (err) {
      setStatusMessage(`Error reading "${file.name}": ${err instanceof Error ? err.message : "Invalid file format"}`);
    }
  };

  const intelligence = useMemo(() => {
    if (rows.length === 0) return null;
    return analyzeDatasetIntelligence(rows, datasetName);
  }, [rows, datasetName]);

  const handleRunAiCommand = (customPrompt?: string) => {
    const query = (customPrompt ?? aiPrompt).trim();
    if (!query || rows.length === 0) return;

    const result = applyAiCommandToRows(rows, query);
    const updated = result.changedCount > 0;
    if (updated) {
      setRows(result.updatedRows);
      persistActiveDataset(result.updatedRows, datasetName, sourceKind, currency, unit);
    }
    setAiHistory((prev) => [
      ...prev,
      { role: "user", text: query },
      { role: "assistant", text: result.summary, updated },
    ]);
    if (!customPrompt) setAiPrompt("");
  };

  return (
    <div className="space-y-6">
      <Card
        title="08 · Corporate Finance & FP&A Command Center · Engine v2.1"
        subtitle="Upload any company financial file (Excel, CSV, PDF, JSON) for instant P&L analysis, cost optimization, and AI-driven scenario updates"
        action={
          rows.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{intelligence?.industry ?? "Corporate"}</Badge>
              <Badge variant={sourceKind === "uploaded" ? "positive" : "neutral"}>
                {sourceKind === "uploaded" ? "Uploaded File" : "Sample Dataset"}
              </Badge>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Upload New File
              </button>
              <button
                type="button"
                onClick={handleClearDataset}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Reset
              </button>
            </div>
          ) : null
        }
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv,.pdf,.json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFileUpload(f);
            e.currentTarget.value = "";
          }}
          className="hidden"
        />

        {rows.length === 0 ? (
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
              if (dropped) void handleFileUpload(dropped);
            }}
            className={`rounded-2xl border-2 border-dashed p-8 text-center transition ${
              isDragging
                ? "border-[#2563EB] bg-blue-500/10"
                : "border-[var(--border-subtle)] bg-[var(--bg-muted)]/50"
            }`}
          >
            <div className="mx-auto max-w-2xl space-y-3">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Upload Your Financial Workbook or Statement to Begin
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Supports multi-sheet Excel workbooks (.xlsx, .xls), CSV exports, PDF reports, and JSON files—even with
                blank spacer rows, title banners, or wide multi-period columns. No placeholder numbers are shown until
                your data is loaded.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium"
                >
                  <option value="USD">Currency: USD ($)</option>
                  <option value="KRW">Currency: KRW (₩)</option>
                  <option value="EUR">Currency: EUR (€)</option>
                  <option value="GBP">Currency: GBP (£)</option>
                </select>
                <select
                  aria-label="Unit scale"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as UnitScale)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium"
                >
                  <option value="units">Scale: Exact Units</option>
                  <option value="thousands">Scale: Thousands (K)</option>
                  <option value="millions">Scale: Millions (M)</option>
                </select>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-500"
                >
                  Choose Financial File (.xlsx, .csv, .pdf)
                </button>
              </div>

              {statusMessage && (
                <p className="pt-2 text-xs font-medium text-[#DC2626]">{statusMessage}</p>
              )}

              <div className="border-t border-[var(--border-subtle)] pt-5">
                <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Or Explore an Industry-Specific Sample Dataset
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {(
                    [
                      "Restaurant & Hospitality",
                      "Retail",
                      "Real Estate",
                      "Corporate & SaaS",
                    ] as IndustryKind[]
                  ).map((ind) => (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => handleLoadIndustrySample(ind)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 px-4 py-3 text-xs">
            <div>
              <span className="font-semibold text-[var(--text-primary)]">{datasetName}</span>
              <span className="ml-2 text-[var(--text-secondary)]">
                · {rows.length} line items · {statusMessage}
              </span>
            </div>
            <Link
              href="/corporate-finance/financial-statements"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Inspect Raw Mapping & Data Hygiene →
            </Link>
          </div>
        )}
      </Card>

      {intelligence && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricTile
              label="Latest Period Revenue"
              value={formatCompactAmount(intelligence.totalRevenue, currency, unit)}
              subtext={`Detected Sector: ${intelligence.industry}`}
              badge={<Badge variant="primary">{intelligence.industry}</Badge>}
            />
            <MetricTile
              label="Total Operating Costs"
              value={formatCompactAmount(intelligence.totalExpenses, currency, unit)}
              subtext={
                intelligence.topCostDriver
                  ? `Top Cost: ${intelligence.topCostDriver.lineItem} (${intelligence.topCostDriver.pctOfRevenue.toFixed(1)}%)`
                  : "No expense lines"
              }
              trend="down"
            />
            <MetricTile
              label="Net Operating Income"
              value={formatCompactAmount(intelligence.netOperatingIncome, currency, unit)}
              subtext={`Operating Margin: ${intelligence.operatingMarginPct.toFixed(1)}%`}
              trend={intelligence.netOperatingIncome >= 0 ? "up" : "down"}
              delta={`${intelligence.operatingMarginPct.toFixed(1)}% Margin`}
            />
            <MetricTile
              label="Reinvestment Headroom"
              value={intelligence.reinvestmentAreas[0]?.split("(")[0].trim() || "Margin Optimization"}
              subtext={
                intelligence.fastestGrowingCost && intelligence.fastestGrowingCost.growthPct !== null
                  ? `Fastest Rising Cost: ${intelligence.fastestGrowingCost.lineItem} (+${intelligence.fastestGrowingCost.growthPct.toFixed(1)}%)`
                  : "Ready for AI scenario modeling"
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card
                title="Cost & Spend Optimization Intelligence"
                subtitle="Automatically ranks your expense structure, flags highest-cost drivers, and identifies where to reinvest"
                noPadding
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5">Expense / Cost Category</th>
                        <th className="px-3 py-2.5 text-right">Amount</th>
                        <th className="px-3 py-2.5 text-right">% of Rev</th>
                        <th className="px-3 py-2.5 text-right">QoQ Change</th>
                        <th className="px-3 py-2.5">Action Signal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {intelligence.costInsights.map((item, idx) => (
                      <tr key={`${item.lineItem}-${idx}`} className="hover:bg-[var(--bg-muted)]/40">
                          <td className="px-4 py-2.5">
                            <div className="font-semibold text-[var(--text-primary)]">{item.lineItem}</div>
                            <div className="text-[11px] text-[var(--text-secondary)]">{item.rationale}</div>
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold">
                            {formatCompactAmount(item.totalAmount, currency, unit)}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono">
                            {item.pctOfRevenue.toFixed(1)}%
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono">
                            {item.growthPct !== null
                              ? `${item.growthPct >= 0 ? "+" : ""}${item.growthPct.toFixed(1)}%`
                              : "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            <Badge
                              variant={
                                item.recommendation === "Reduce / Audit"
                                  ? "negative"
                                  : item.recommendation === "Reinvest / Scale"
                                    ? "positive"
                                    : "neutral"
                              }
                            >
                              {item.recommendation}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {sheetSections.length > 0 && (
                <Card
                  title="Auto-Classified Workbook Sections"
                  subtitle="Sheets and tables are labeled by financial function rather than raw tab names"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {sheetSections.map((sec) => (
                      <div
                        key={sec.rawName}
                        className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/40 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[var(--text-primary)]">{sec.smartTitle}</span>
                            <Badge variant="neutral">{sec.rowCount} rows</Badge>
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{sec.summary}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px]">
                          <span className="text-[var(--text-muted)]">Source: {sec.rawName}</span>
                          <Link href={sec.targetRoute} className="font-semibold text-[#2563EB] hover:underline">
                            {sec.targetLabel} →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card
                title="AI Financial Copilot (Live Data Editor)"
                subtitle="Ask questions or modify your uploaded numbers directly—changes sync across all FP&A views"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Which cost is highest?",
                      "Cut all expenses by 8%",
                      "Increase marketing by 15%",
                      "Grow revenue by 12%",
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleRunAiCommand(preset)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[#2563EB]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/40 p-3 text-xs">
                    {aiHistory.length === 0 ? (
                      <p className="text-[var(--text-secondary)]">
                        Try asking <strong>&ldquo;Which cost is highest?&rdquo;</strong> or give an edit command like{" "}
                        <strong>&ldquo;Cut COGS by 6%&rdquo;</strong> to update your P&L and margins live.
                      </p>
                    ) : (
                      aiHistory.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`rounded-lg p-2.5 ${
                            msg.role === "user"
                              ? "ml-6 bg-[#2563EB] text-white"
                              : "mr-4 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                          }`}
                        >
                          <div>{msg.text}</div>
                          {msg.updated && (
                            <div className="mt-1 text-[10px] font-semibold text-[#16A34A]">
                              ✓ Dataset updated & synced to storage
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleRunAiCommand();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="e.g., Reduce labor by 5% or Increase ads by 10%..."
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                    >
                      Run
                    </button>
                  </form>
                </div>
              </Card>

              <Card
                title="Connected FP&A Workspaces"
                subtitle="Modules automatically unlock based on the columns and statements inside your file"
              >
                <div className="space-y-2.5">
                  {intelligence.availableModules.map((mod) => (
                    <div
                      key={mod.id}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs ${
                        mod.available
                          ? "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-muted)]/30 opacity-60"
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">{mod.label}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{mod.reason}</div>
                      </div>
                      {mod.available ? (
                        <Link
                          href={mod.href}
                          className="rounded-md bg-[#2563EB]/10 px-2.5 py-1 font-semibold text-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                        >
                          Open
                        </Link>
                      ) : (
                        <Badge variant="neutral">Needs Data</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
