"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { CorporateFileWorkspace } from "@/components/corporate-finance/CorporateFileWorkspace";
import {
  buildDeterministicAiAnalystNotes,
  compareForecastScenarios,
  createStarterForecastModel,
  formatForecastMoney,
  runThreeStatementForecast,
  validateForecastModel,
  type ForecastModelRecord,
  type HistoricalPeriodStatement,
  type PeriodAssumption,
  type ReportingCurrency,
  type ReportingFrequency,
  type ScenarioKind,
} from "@/lib/finance/forecastEngine";

type BuilderTab =
  | "overview"
  | "historical"
  | "assumptions"
  | "results"
  | "scenarios"
  | "validation";

type StatementSubTab = "income" | "balance" | "cashflow";

const MODELS_STORAGE_KEY = "orbistone_forecast_models_v1";
const ACTIVE_DATASET_STORAGE_KEY = "orbistone_active_financial_dataset_v1";

function parseCsvRows(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(",").map((cell) => cell.replace(/^"|"$/g, "").trim()));
}

export function ForecastBuilderWorkspace() {

  React.useEffect(() => { fetch("/api/forecasts", { cache: "no-store" }).catch(() => {}); }, []);
  const [models, setModels] = useState<ForecastModelRecord[]>(() => [
    createStarterForecastModel("FY27 Operating Forecast"),
  ]);
  const [selectedModelId, setSelectedModelId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<BuilderTab>("overview");
  const [statementSubTab, setStatementSubTab] = useState<StatementSubTab>("income");
  const [newModelName, setNewModelName] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>(
    "Starter model loaded — edit values or import CSV/Excel data."
  );

  const [histPeriodInput, setHistPeriodInput] = useState("FY26A");
  const [histRevInput, setHistRevInput] = useState("1350000");
  const [histCogsInput, setHistCogsInput] = useState("459000");
  const [histOpexInput, setHistOpexInput] = useState("430000");
  const [histCashInput, setHistCashInput] = useState("365000");
  const [histArInput, setHistArInput] = useState("155000");
  const [histInvInput, setHistInvInput] = useState("112000");
  const [histPpeInput, setHistPpeInput] = useState("470000");
  const [histApInput, setHistApInput] = useState("92000");
  const [histDebtInput, setHistDebtInput] = useState("260000");
  const [histEquityInput, setHistEquityInput] = useState("740000");
  const [accountClassFilter, setAccountClassFilter] = useState<string>("All Accounts");
  const [activeFinancialDatasetName, setActiveFinancialDatasetName] = useState<string | null>(null);

  const [customScName, setCustomScName] = useState("Custom Sensitivity");
  const [customRevDelta, setCustomRevDelta] = useState("5");
  const [customGmDelta, setCustomGmDelta] = useState("1");
  const [customOpexPct, setCustomOpexPct] = useState("2");
  const [customCapexPct, setCustomCapexPct] = useState("0");
  const [customRateDelta, setCustomRateDelta] = useState("0");
  const [customWcDaysDelta, setCustomWcDaysDelta] = useState("0");

  useEffect(() => {
    try {
      const dsRaw = window.localStorage.getItem(ACTIVE_DATASET_STORAGE_KEY);
      if (dsRaw) {
        const dsParsed = JSON.parse(dsRaw);
        if (dsParsed && typeof dsParsed.name === "string" && dsParsed.name.trim()) {
          setActiveFinancialDatasetName(dsParsed.name);
        }
      }
    } catch {}
    try {
      const raw = window.localStorage.getItem(MODELS_STORAGE_KEY);
      if (!raw) {
        setSelectedModelId((prev) => prev || models[0]?.id || "");
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.models)) {
        setModels(parsed.models);
        setSelectedModelId(parsed.selectedModelId || parsed.models[0]?.id || "");
        setStatusMessage("Restored saved forecast models from browser storage.");
      }
    } catch {
      setSelectedModelId((prev) => prev || models[0]?.id || "");
    }
  }, []);

  useEffect(() => {
    if (!selectedModelId && models.length > 0) {
      setSelectedModelId(models[0].id);
    }
  }, [models, selectedModelId]);

  const activeModel = useMemo(
    () => models.find((m) => m.id === selectedModelId) ?? null,
    [models, selectedModelId]
  );

  function persistModels(nextModels: ForecastModelRecord[], nextSelectedId?: string) {
    setModels(nextModels);
    const chosenId = nextSelectedId !== undefined ? nextSelectedId : selectedModelId;
    if (nextSelectedId !== undefined) setSelectedModelId(nextSelectedId);
    try {
      window.localStorage.setItem(
        MODELS_STORAGE_KEY,
        JSON.stringify({ models: nextModels, selectedModelId: chosenId })
      );
    } catch {}
  }

  function updateActiveModel(updater: (m: ForecastModelRecord) => ForecastModelRecord) {
    if (!activeModel) return;
    const updated = models.map((m) =>
      m.id === activeModel.id ? { ...updater(m), updatedAt: new Date().toISOString() } : m
    );
    persistModels(updated);
  }

  function handleCreateForecast(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const title = newModelName.trim() || `Forecast Model ${models.length + 1}`;
    const created = createStarterForecastModel(title);
    const next = [...models, created];
    persistModels(next, created.id);
    setNewModelName("");
    setStatusMessage(`Created forecast model "${created.name}".`);
  }

  function handleSaveModelVersion() {
    if (!activeModel) return;
    const snap = {
      versionId: `v${activeModel.versions.length + 1}-${Date.now()}`,
      savedAt: new Date().toISOString(),
      label: `Snapshot v${activeModel.versions.length + 1} (${activeModel.frequency})`,
    };
    const next = models.map((m) =>
      m.id === activeModel.id
        ? { ...m, updatedAt: snap.savedAt, versions: [snap, ...m.versions] }
        : m
    );
    persistModels(next);
    setStatusMessage(`Saved ${snap.label} for "${activeModel.name}".`);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (!activeModel) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const rows = parseCsvRows(text);
      if (rows.length < 2) {
        setStatusMessage(
          `Imported "${file.name}" (no data rows detected — check delimiter or sheet format).`
        );
        return;
      }
      const importedPeriods: HistoricalPeriodStatement[] = rows.slice(1).map((cols, idx) => {
        const rev = Number(cols[1]) || 0;
        const cogs = Number(cols[2]) || 0;
        const opex = Number(cols[3]) || 0;
        const cash = Number(cols[4]) || 0;
        const ar = Number(cols[5]) || 0;
        const inv = Number(cols[6]) || 0;
        const ppe = Number(cols[7]) || 0;
        const ap = Number(cols[8]) || 0;
        const debt = Number(cols[9]) || 0;
        const eq = Number(cols[10]) || Math.max(0, cash + ar + inv + ppe - ap - debt);
        return {
          period: cols[0] || `Imp-${idx + 1}`,
          revenue: rev,
          cogs,
          operatingExpenses: opex,
          depreciationAndAmortisation: Number(cols[11]) || 0,
          interestExpense: Number(cols[12]) || 0,
          taxExpense: Number(cols[13]) || 0,
          cash,
          accountsReceivable: ar,
          inventory: inv,
          ppe,
          otherAssets: 0,
          accountsPayable: ap,
          debt,
          otherLiabilities: 0,
          shareholdersEquity: eq,
          capex: Number(cols[14]) || 0,
          debtIssuanceRepayment: Number(cols[15]) || 0,
        };
      });

      updateActiveModel((m) => ({
        ...m,
        historicalPeriods: [...m.historicalPeriods, ...importedPeriods],
      }));
      setActiveTab("historical");
      setStatusMessage(
        `Imported ${importedPeriods.length} historical period(s) from "${file.name}".`
      );
    };
    reader.readAsText(file);
  }

  function handleAddHistoricalPeriod(e: React.FormEvent) {
    e.preventDefault();
    if (!activeModel) return;
    const pLabel = histPeriodInput.trim();
    if (!pLabel) {
      setStatusMessage("Period label is required (e.g., FY26A or Q1-26).");
      return;
    }
    const entry: HistoricalPeriodStatement = {
      period: pLabel,
      revenue: Math.max(0, Number(histRevInput) || 0),
      cogs: Math.max(0, Number(histCogsInput) || 0),
      operatingExpenses: Math.max(0, Number(histOpexInput) || 0),
      depreciationAndAmortisation: 0,
      interestExpense: 0,
      taxExpense: 0,
      cash: Math.max(0, Number(histCashInput) || 0),
      accountsReceivable: Math.max(0, Number(histArInput) || 0),
      inventory: Math.max(0, Number(histInvInput) || 0),
      ppe: Math.max(0, Number(histPpeInput) || 0),
      otherAssets: 0,
      accountsPayable: Math.max(0, Number(histApInput) || 0),
      debt: Math.max(0, Number(histDebtInput) || 0),
      otherLiabilities: 0,
      shareholdersEquity: Math.max(0, Number(histEquityInput) || 0),
      capex: 0,
      debtIssuanceRepayment: 0,
    };

    updateActiveModel((m) => ({
      ...m,
      historicalPeriods: [...m.historicalPeriods, entry],
    }));
    setStatusMessage(`Added historical period "${pLabel}".`);
  }

  const projections = useMemo(
    () => (activeModel ? runThreeStatementForecast(activeModel) : []),
    [activeModel]
  );

  const validation = useMemo(
    () =>
      activeModel
        ? validateForecastModel(activeModel, projections)
        : { checks: [], overallStatus: "ERROR" as const, isValidated: false },
    [activeModel, projections]
  );

  const scenarioComparison = useMemo(
    () => (activeModel ? compareForecastScenarios(activeModel) : []),
    [activeModel]
  );

  const aiNotes = useMemo(
    () =>
      activeModel
        ? buildDeterministicAiAnalystNotes(activeModel, projections, validation)
        : null,
    [activeModel, projections, validation]
  );

  const kpis = useMemo(() => {
    const forecastRevenue = projections.reduce((s, r) => s + r.revenue, 0);
    const forecastEbitda = projections.reduce((s, r) => s + r.ebitda, 0);
    const forecastNetIncome = projections.reduce((s, r) => s + r.netIncome, 0);
    const forecastEndingCash =
      projections.length > 0 ? projections[projections.length - 1].endingCash : 0;
    return { forecastRevenue, forecastEbitda, forecastNetIncome, forecastEndingCash };
  }, [projections]);

  const historicalVsForecastChartData = useMemo(() => {
    if (!activeModel) return [];
    const histItems = activeModel.historicalPeriods.map((h) => ({
      period: h.period,
      HistoricalRevenue: Math.round(h.revenue),
      ForecastRevenue: 0,
    }));
    const projItems = projections.map((p) => ({
      period: p.period,
      HistoricalRevenue: 0,
      ForecastRevenue: Math.round(p.revenue),
    }));
    return [...histItems, ...projItems];
  }, [activeModel, projections]);

  function handleExportExcel() {
    if (!activeModel) return;
    const esc = (v: string | number) =>
      String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const headers = [
      "Period", "Revenue", "COGS", "Gross Profit", "OpEx", "EBITDA", "D&A", "EBIT",
      "Interest", "Tax", "Net Income", "Operating CF", "CapEx", "Free Cash Flow", "Ending Cash",
    ];
    const xmlRows = [
      `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`).join("")}</Row>`,
      ...projections.map((r) => {
        const vals = [
          r.period, r.revenue.toFixed(2), r.cogs.toFixed(2), r.grossProfit.toFixed(2),
          r.operatingExpenses.toFixed(2), r.ebitda.toFixed(2), r.depreciationAndAmortisation.toFixed(2),
          r.ebit.toFixed(2), r.interestExpense.toFixed(2), r.tax.toFixed(2), r.netIncome.toFixed(2),
          r.operatingCashFlow.toFixed(2), r.capitalExpenditures.toFixed(2), r.freeCashFlow.toFixed(2),
          r.endingCash.toFixed(2),
        ];
        return `<Row>${vals.map((v) => `<Cell><Data ss:Type="String">${esc(v)}</Data></Cell>`).join("")}</Row>`;
      }),
    ].join("");

    const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Forecast Model">
    <Table>${xmlRows}</Table>
  </Worksheet>
</Workbook>`;
    const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeModel.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-forecast.xls`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`Exported "${activeModel.name}" to Excel (.xls).`);
  }

  function handleExportPdf() {
    if (!activeModel) return;
    window.print();
    setStatusMessage(`Opened print/PDF export dialog for "${activeModel.name}".`);
  }

  function updateAssumptionField(idx: number, updater: (a: PeriodAssumption) => PeriodAssumption) {
    updateActiveModel((m) => ({
      ...m,
      assumptions: m.assumptions.map((item, i) => (i === idx ? updater(item) : item)),
    }));
  }

  function handleCreateCustomScenario(e: React.FormEvent) {
    e.preventDefault();
    if (!activeModel || !customScName.trim()) return;
    const id = `sc-${Date.now()}`;
    const newSc = {
      id,
      name: customScName.trim(),
      kind: "Custom" as ScenarioKind,
      revenueGrowthDeltaPct: Number(customRevDelta) || 0,
      grossMarginDeltaPct: Number(customGmDelta) || 0,
      opexChangePct: Number(customOpexPct) || 0,
      salaryGrowthDeltaPct: 0,
      capexChangePct: Number(customCapexPct) || 0,
      interestRateDeltaPct: Number(customRateDelta) || 0,
      workingCapitalDaysDelta: Number(customWcDaysDelta) || 0,
    };
    updateActiveModel((m) => ({
      ...m,
      scenarios: [...m.scenarios, newSc],
      activeScenarioId: id,
    }));
    setStatusMessage(`Created and activated scenario "${newSc.name}".`);
  }

  return (
    <div className="space-y-6">
      {activeFinancialDatasetName ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-xs text-sky-200">
          <div>
            <span className="font-semibold">Active Financial Dataset:</span> {activeFinancialDatasetName}
          </div>
          <a href="/corporate-finance/financial-statements" className="font-semibold text-sky-400 hover:underline">
            Open Financial Statements →
          </a>
        </div>
      ) : null}
      <CorporateFileWorkspace />
      <Card
        title="Forecast Builder"
        subtitle="Build, manage and analyse financial forecasts using historical financial data, business assumptions and scenario analysis."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <DataSourceTag origin="DEMO" label="Historical Actuals vs. Forecast Inputs" />
            <input
              type="text"
              aria-label="New forecast name"
              placeholder="New forecast name..."
              value={newModelName}
              onChange={(e) => setNewModelName(e.target.value)}
              className="w-40 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => handleCreateForecast()}
              className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
            >
              Create Forecast
            </button>
            <label className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold hover:opacity-90">
              Import Financial Data
              <input
                type="file"
                accept=".csv,.xls,.xlsx,.txt"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
            <button
              type="button"
              disabled={!activeModel}
              onClick={handleSaveModelVersion}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            >
              Save Model
            </button>
            <button
              type="button"
              disabled={!activeModel}
              onClick={handleExportExcel}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            >
              Export Excel
            </button>
            <button
              type="button"
              disabled={!activeModel}
              onClick={handleExportPdf}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            >
              Export PDF
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <label className="font-medium text-[var(--text-secondary)]">Active Model:</label>
            <select
              aria-label="Select Forecast Model"
              value={activeModel?.id ?? ""}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-semibold"
            >
              <option value="">— No Model Selected —</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.currency} · {m.frequency})
                </option>
              ))}
            </select>
            {activeModel ? (
              <Badge
                variant={
                  validation.overallStatus === "PASSED"
                    ? "primary"
                    : validation.overallStatus === "WARNING"
                      ? "primary"
                      : "neutral"
                }
              >
                Validation: {validation.overallStatus}
              </Badge>
            ) : null}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">{statusMessage}</span>
        </div>
      </Card>

      {!activeModel ? (
        <Card
          title="No Forecast Model Selected"
          subtitle="Create a new forecast model to enter historical statements, configure assumptions, and run projections."
        >
          <button
            type="button"
            onClick={() => handleCreateForecast()}
            className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
          >
            Create Forecast
          </button>
        </Card>
      ) : (
        <>
          <div
            className="flex flex-wrap gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2"
            role="tablist"
            aria-label="Forecast Builder Sections"
          >
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "historical", label: "Historical Financials" },
                { id: "assumptions", label: "Assumptions" },
                { id: "results", label: "Forecast Results" },
                { id: "scenarios", label: "Scenarios" },
                { id: "validation", label: "Model Validation" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#2563EB] text-white"
                    : "bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricTile
                  label="Forecast Revenue"
                  value={formatForecastMoney(kpis.forecastRevenue, activeModel.currency)}
                  subtext={`Projected across ${projections.length} period(s)`}
                  badge={<Badge variant="primary">Forecast</Badge>}
                />
                <MetricTile
                  label="Forecast EBITDA"
                  value={formatForecastMoney(kpis.forecastEbitda, activeModel.currency)}
                  subtext="Cumulative operating earnings before D&A"
                />
                <MetricTile
                  label="Forecast Net Income"
                  value={formatForecastMoney(kpis.forecastNetIncome, activeModel.currency)}
                  subtext="After interest and effective tax"
                />
                <MetricTile
                  label="Forecast Ending Cash"
                  value={formatForecastMoney(kpis.forecastEndingCash, activeModel.currency)}
                  subtext={`Validation: ${validation.overallStatus}`}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card
                  title="Revenue Forecast & Historical vs. Forecast"
                  subtitle="Historical actuals vs. projected forecast revenue."
                >
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={historicalVsForecastChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip
                          formatter={(val) =>
                            formatForecastMoney(Number(val) || 0, activeModel.currency)
                          }
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="HistoricalRevenue" name="Historical Actual" fill="#64748b" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="ForecastRevenue" name="Projected Forecast" fill="#2563EB" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card
                  title="EBITDA Forecast & Scenario Comparison"
                  subtitle="Cumulative EBITDA across Base, Bull, Bear, and custom scenarios."
                >
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={scenarioComparison.map((s) => ({
                          scenario: s.scenarioName,
                          EBITDA: Math.round(s.totalEbitda),
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="scenario" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip
                          formatter={(val) =>
                            formatForecastMoney(Number(val) || 0, activeModel.currency)
                          }
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="EBITDA" name="Cumulative EBITDA" fill="#16A34A" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card
                  title="AI Forecast Analyst"
                  subtitle="Grounded strictly in the active model's inputs and calculated projections."
                >
                  {aiNotes ? (
                    <div className="space-y-2.5 text-xs leading-relaxed">
                      <p><span className="font-semibold">Summary:</span> {aiNotes.performanceSummary}</p>
                      <p><span className="font-semibold">Revenue Drivers:</span> {aiNotes.revenueDrivers}</p>
                      <p><span className="font-semibold">EBITDA Bridge:</span> {aiNotes.ebitdaBridge}</p>
                      <p><span className="font-semibold">Scenario Comparison:</span> {aiNotes.scenarioComparison}</p>
                      <p><span className="font-semibold">Liquidity Risk:</span> {aiNotes.liquidityRisks}</p>
                      <p><span className="font-semibold">Assumption Check:</span> {aiNotes.unusualAssumptions}</p>
                    </div>
                  ) : null}
                </Card>

                <Card
                  title="Model Validation Status & Recent Model Activity"
                  subtitle="Saved version history and automated check status."
                >
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3">
                      <span className="font-semibold">Overall Validation Status</span>
                      <Badge
                        variant={
                          validation.overallStatus === "PASSED"
                            ? "primary"
                            : validation.overallStatus === "WARNING"
                              ? "primary"
                              : "neutral"
                        }
                      >
                        {validation.overallStatus}
                      </Badge>
                    </div>
                    <div className="space-y-1.5">
                      <p className="font-semibold">Recent Model Versions</p>
                      {activeModel.versions.map((v) => (
                        <div
                          key={v.versionId}
                          className="flex justify-between rounded border border-[var(--border-subtle)] px-3 py-1.5 font-mono text-[11px]"
                        >
                          <span>{v.label}</span>
                          <span className="text-[var(--text-secondary)]">
                            {new Date(v.savedAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "historical" && (
            <div className="space-y-6">
              <Card
                title="Reporting Controls & Manual Historical Entry"
                subtitle="Select reporting currency/frequency, filter account classification, or add historical actuals."
              >
                <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
                  <label className="font-medium">
                    Currency:
                    <select
                      value={activeModel.currency}
                      onChange={(e) =>
                        updateActiveModel((m) => ({
                          ...m,
                          currency: e.target.value as ReportingCurrency,
                        }))
                      }
                      className="ml-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 font-semibold"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="KRW">KRW (₩)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </label>

                  <label className="font-medium">
                    Frequency:
                    <select
                      value={activeModel.frequency}
                      onChange={(e) =>
                        updateActiveModel((m) => ({
                          ...m,
                          frequency: e.target.value as ReportingFrequency,
                        }))
                      }
                      className="ml-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 font-semibold"
                    >
                      <option value="Annual">Annual</option>
                      <option value="Quarterly">Quarterly</option>
                    </select>
                  </label>

                  <label className="font-medium">
                    Account Classification:
                    <select
                      value={accountClassFilter}
                      onChange={(e) => setAccountClassFilter(e.target.value)}
                      className="ml-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 font-semibold"
                    >
                      <option value="All Accounts">All Accounts</option>
                      <option value="Income Statement">Income Statement</option>
                      <option value="Balance Sheet">Balance Sheet</option>
                    </select>
                  </label>
                </div>

                <form
                  onSubmit={handleAddHistoricalPeriod}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6 text-xs"
                >
                  <input type="text" placeholder="Period (e.g., FY26A)" value={histPeriodInput} onChange={(e) => setHistPeriodInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5" />
                  <input type="number" placeholder="Revenue" value={histRevInput} onChange={(e) => setHistRevInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="COGS" value={histCogsInput} onChange={(e) => setHistCogsInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="OpEx" value={histOpexInput} onChange={(e) => setHistOpexInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="Cash" value={histCashInput} onChange={(e) => setHistCashInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <button type="submit" className="rounded bg-[#2563EB] px-3 py-1.5 font-semibold text-white">+ Add Period</button>
                  <input type="number" placeholder="AR" value={histArInput} onChange={(e) => setHistArInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="Inventory" value={histInvInput} onChange={(e) => setHistInvInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="PP&E" value={histPpeInput} onChange={(e) => setHistPpeInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="AP" value={histApInput} onChange={(e) => setHistApInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="Debt" value={histDebtInput} onChange={(e) => setHistDebtInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                  <input type="number" placeholder="Equity" value={histEquityInput} onChange={(e) => setHistEquityInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                </form>
              </Card>

              <Card
                title="Historical Financial Statements (Actuals)"
                subtitle={`Showing ${accountClassFilter} across ${activeModel.historicalPeriods.length} historical period(s).`}
                noPadding
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5 font-sans">Period</th>
                        <th className="px-3 py-2.5 text-right">Revenue</th>
                        <th className="px-3 py-2.5 text-right">COGS</th>
                        <th className="px-3 py-2.5 text-right">OpEx</th>
                        <th className="px-3 py-2.5 text-right">Cash</th>
                        <th className="px-3 py-2.5 text-right">AR</th>
                        <th className="px-3 py-2.5 text-right">Inventory</th>
                        <th className="px-3 py-2.5 text-right">PP&amp;E</th>
                        <th className="px-3 py-2.5 text-right">AP</th>
                        <th className="px-3 py-2.5 text-right">Debt</th>
                        <th className="px-4 py-2.5 text-right">Equity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {activeModel.historicalPeriods.map((h) => (
                        <tr key={h.period}>
                          <td className="px-4 py-2 font-sans font-semibold">{h.period}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.revenue, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.cogs, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.operatingExpenses, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.cash, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.accountsReceivable, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.inventory, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.ppe, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.accountsPayable, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(h.debt, activeModel.currency)}</td>
                          <td className="px-4 py-2 text-right">{formatForecastMoney(h.shareholdersEquity, activeModel.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {activeTab === "assumptions" && (
            <Card
              title="Editable Forecast Assumptions by Period"
              subtitle="Clearly separated from historical actuals: edit revenue, expense, working capital, investment, financing, and tax drivers."
              noPadding
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-4 py-2.5 font-sans">Period</th>
                      <th className="px-2 py-2.5 text-right">Rev Gr %</th>
                      <th className="px-2 py-2.5 text-right">GM %</th>
                      <th className="px-2 py-2.5 text-right">OpEx</th>
                      <th className="px-2 py-2.5 text-right">AR Days</th>
                      <th className="px-2 py-2.5 text-right">Inv Days</th>
                      <th className="px-2 py-2.5 text-right">AP Days</th>
                      <th className="px-2 py-2.5 text-right">CapEx</th>
                      <th className="px-2 py-2.5 text-right">D&amp;A</th>
                      <th className="px-2 py-2.5 text-right">Rate %</th>
                      <th className="px-3 py-2.5 text-right">Tax %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {activeModel.assumptions.map((a, idx) => (
                      <tr key={a.period}>
                        <td className="px-4 py-2 font-sans font-semibold">{a.period}</td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" step="0.5" value={a.revenueGrowthPct} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, revenueGrowthPct: Number(e.target.value) || 0 }))} className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" step="0.5" value={a.grossMarginPct} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, grossMarginPct: Number(e.target.value) || 0 }))} className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" value={a.operatingExpenses} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, operatingExpenses: Number(e.target.value) || 0 }))} className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" value={a.arDays} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, arDays: Number(e.target.value) || 0 }))} className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" value={a.inventoryDays} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, inventoryDays: Number(e.target.value) || 0 }))} className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" value={a.apDays} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, apDays: Number(e.target.value) || 0 }))} className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" value={a.capex} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, capex: Number(e.target.value) || 0 }))} className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" value={a.depreciation} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, depreciation: Number(e.target.value) || 0 }))} className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-2 py-1.5 text-right">
                          <input type="number" step="0.25" value={a.interestRatePct} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, interestRatePct: Number(e.target.value) || 0 }))} className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                        <td className="px-3 py-1.5 text-right">
                          <input type="number" step="0.5" value={a.effectiveTaxRatePct} onChange={(e) => updateAssumptionField(idx, (item) => ({ ...item, effectiveTaxRatePct: Number(e.target.value) || 0 }))} className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-1 text-right" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === "results" && (
            <Card
              title="Linked Three-Statement Forecast Projections"
              subtitle="Projected statements linked via deterministic working capital, CapEx, debt, and net income."
              action={
                <div className="flex gap-1 rounded-lg bg-[var(--bg-muted)] p-1 text-xs">
                  {(
                    [
                      { id: "income", label: "Income Statement" },
                      { id: "balance", label: "Balance Sheet" },
                      { id: "cashflow", label: "Cash Flow Statement" },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setStatementSubTab(sub.id)}
                      className={`rounded-md px-2.5 py-1 font-semibold ${
                        statementSubTab === sub.id
                          ? "bg-[#2563EB] text-white"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              }
              noPadding
            >
              <div className="overflow-x-auto">
                {statementSubTab === "income" && (
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5 font-sans">Period</th>
                        <th className="px-3 py-2.5 text-right">Revenue</th>
                        <th className="px-3 py-2.5 text-right">COGS</th>
                        <th className="px-3 py-2.5 text-right">Gross Profit</th>
                        <th className="px-3 py-2.5 text-right">OpEx</th>
                        <th className="px-3 py-2.5 text-right">EBITDA</th>
                        <th className="px-3 py-2.5 text-right">D&amp;A</th>
                        <th className="px-3 py-2.5 text-right">EBIT</th>
                        <th className="px-3 py-2.5 text-right">Interest</th>
                        <th className="px-3 py-2.5 text-right">Tax</th>
                        <th className="px-4 py-2.5 text-right">Net Income</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {projections.map((r) => (
                        <tr key={r.period}>
                          <td className="px-4 py-2 font-sans font-semibold">{r.period}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.revenue, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.cogs, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.grossProfit, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.operatingExpenses, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right font-semibold">{formatForecastMoney(r.ebitda, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.depreciationAndAmortisation, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.ebit, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.interestExpense, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.tax, activeModel.currency)}</td>
                          <td className="px-4 py-2 text-right font-semibold">{formatForecastMoney(r.netIncome, activeModel.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {statementSubTab === "balance" && (
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5 font-sans">Period</th>
                        <th className="px-3 py-2.5 text-right">Cash</th>
                        <th className="px-3 py-2.5 text-right">AR</th>
                        <th className="px-3 py-2.5 text-right">Inventory</th>
                        <th className="px-3 py-2.5 text-right">PP&amp;E</th>
                        <th className="px-3 py-2.5 text-right">Total Assets</th>
                        <th className="px-3 py-2.5 text-right">AP</th>
                        <th className="px-3 py-2.5 text-right">Debt</th>
                        <th className="px-3 py-2.5 text-right">Equity</th>
                        <th className="px-4 py-2.5 text-right">L+E Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {projections.map((r) => (
                        <tr key={r.period}>
                          <td className="px-4 py-2 font-sans font-semibold">{r.period}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.cash, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.accountsReceivable, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.inventory, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.ppe, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right font-semibold">{formatForecastMoney(r.totalAssets, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.accountsPayable, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.debt, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.shareholdersEquity, activeModel.currency)}</td>
                          <td className="px-4 py-2 text-right font-semibold">{formatForecastMoney(r.totalLiabilitiesAndEquity, activeModel.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {statementSubTab === "cashflow" && (
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5 font-sans">Period</th>
                        <th className="px-3 py-2.5 text-right">Net Income</th>
                        <th className="px-3 py-2.5 text-right">D&amp;A</th>
                        <th className="px-3 py-2.5 text-right">WC Chg</th>
                        <th className="px-3 py-2.5 text-right">Operating CF</th>
                        <th className="px-3 py-2.5 text-right">CapEx</th>
                        <th className="px-3 py-2.5 text-right">Investing CF</th>
                        <th className="px-3 py-2.5 text-right">Financing CF</th>
                        <th className="px-3 py-2.5 text-right">Net Chg Cash</th>
                        <th className="px-4 py-2.5 text-right">Ending Cash</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {projections.map((r) => (
                        <tr key={r.period}>
                          <td className="px-4 py-2 font-sans font-semibold">{r.period}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.netIncome, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.depreciationAndAmortisation, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.workingCapitalChanges, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right font-semibold">{formatForecastMoney(r.operatingCashFlow, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.capitalExpenditures, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.investingCashFlow, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.financingCashFlow, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(r.netChangeInCash, activeModel.currency)}</td>
                          <td className="px-4 py-2 text-right font-semibold">{formatForecastMoney(r.endingCash, activeModel.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </Card>
          )}

          {activeTab === "scenarios" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card
                  title="Scenario Selector & Custom Scenario Builder"
                  subtitle="Switch between Base, Bull, Bear, or create a custom scenario."
                >
                  <div className="mb-4 flex flex-wrap gap-2">
                    {activeModel.scenarios.map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() =>
                          updateActiveModel((m) => ({ ...m, activeScenarioId: sc.id }))
                        }
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          activeModel.activeScenarioId === sc.id
                            ? "border-[#2563EB] bg-[#2563EB] text-white"
                            : "border-[var(--border-subtle)] bg-[var(--bg-muted)]"
                        }`}
                      >
                        {sc.name}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleCreateCustomScenario} className="grid grid-cols-2 gap-2 text-xs">
                    <input type="text" value={customScName} onChange={(e) => setCustomScName(e.target.value)} placeholder="Scenario name" className="col-span-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5" />
                    <input type="number" step="0.5" value={customRevDelta} onChange={(e) => setCustomRevDelta(e.target.value)} placeholder="Rev Growth Delta %" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                    <input type="number" step="0.5" value={customGmDelta} onChange={(e) => setCustomGmDelta(e.target.value)} placeholder="Gross Margin Delta %" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                    <input type="number" step="0.5" value={customOpexPct} onChange={(e) => setCustomOpexPct(e.target.value)} placeholder="OpEx Change %" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                    <input type="number" step="0.5" value={customCapexPct} onChange={(e) => setCustomCapexPct(e.target.value)} placeholder="CapEx Change %" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                    <input type="number" step="0.25" value={customRateDelta} onChange={(e) => setCustomRateDelta(e.target.value)} placeholder="Interest Rate Delta %" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                    <input type="number" value={customWcDaysDelta} onChange={(e) => setCustomWcDaysDelta(e.target.value)} placeholder="WC Days Delta" className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono" />
                    <button type="submit" className="col-span-2 rounded bg-[#2563EB] px-3 py-1.5 font-semibold text-white">Save &amp; Apply Custom Scenario</button>
                  </form>
                </Card>

                <Card
                  title="Scenario Comparison Chart"
                  subtitle="Compare Revenue, EBITDA, and Free Cash Flow across scenarios."
                >
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={scenarioComparison.map((s) => ({
                          name: s.scenarioName,
                          Revenue: Math.round(s.totalRevenue),
                          EBITDA: Math.round(s.totalEbitda),
                          FCF: Math.round(s.totalFreeCashFlow),
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip
                          formatter={(val) =>
                            formatForecastMoney(Number(val) || 0, activeModel.currency)
                          }
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="Revenue" fill="#2563EB" radius={[2, 2, 0, 0]} />
                        <Bar dataKey="EBITDA" fill="#16A34A" radius={[2, 2, 0, 0]} />
                        <Bar dataKey="FCF" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <Card
                title="Scenario Comparison Table"
                subtitle="Cumulative revenue, EBITDA, net income, free cash flow, and ending cash."
                noPadding
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                      <tr>
                        <th className="px-4 py-2.5 font-sans">Scenario</th>
                        <th className="px-3 py-2.5 text-right">Revenue</th>
                        <th className="px-3 py-2.5 text-right">EBITDA</th>
                        <th className="px-3 py-2.5 text-right">Net Income</th>
                        <th className="px-3 py-2.5 text-right">Free Cash Flow</th>
                        <th className="px-4 py-2.5 text-right">Ending Cash</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {scenarioComparison.map((s) => (
                        <tr key={s.scenarioId}>
                          <td className="px-4 py-2 font-sans font-semibold">{s.scenarioName}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(s.totalRevenue, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(s.totalEbitda, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(s.totalNetIncome, activeModel.currency)}</td>
                          <td className="px-3 py-2 text-right">{formatForecastMoney(s.totalFreeCashFlow, activeModel.currency)}</td>
                          <td className="px-4 py-2 text-right font-semibold">{formatForecastMoney(s.endingCash, activeModel.currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {activeTab === "validation" && (
            <Card
              title="Model Validation Suite"
              subtitle="Checks Balance Sheet reconciliation, Cash Flow tie-out, missing data, formulas, assumptions, and periods."
            >
              <div className="space-y-3 text-xs">
                {validation.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3"
                  >
                    <div>
                      <p className="font-semibold">{chk.checkName}</p>
                      <p className="mt-0.5 text-[var(--text-secondary)]">{chk.detail}</p>
                    </div>
                    <Badge
                      variant={
                        chk.status === "PASSED"
                          ? "primary"
                          : chk.status === "WARNING"
                            ? "primary"
                            : "neutral"
                      }
                    >
                      {chk.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
