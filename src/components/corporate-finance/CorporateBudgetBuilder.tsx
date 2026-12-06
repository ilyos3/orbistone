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
  computeCorporateScenario,
  computeVariance,
  formatMoney,
  projectExpenseMonthly,
  projectStreamMonthly,
  type CurrencyCode,
  type DepartmentInput,
  type ExpenseLineInput,
  type RevenueStreamInput,
  type ScenarioInput,
} from "@/lib/finance/budgetEngine";

type CorpTab = "overview" | "revenue" | "expenses" | "departments" | "scenarios";
type ReportingPeriod = "monthly" | "quarterly" | "annual";

const STORAGE_KEY = "orbistone_corporate_budget_v1";
const ACTIVE_DATASET_STORAGE_KEY = "orbistone_active_financial_dataset_v1";

const STARTER_REVENUE: RevenueStreamInput[] = [
  {
    id: "rs-1",
    name: "Core Subscription Licenses",
    offeringType: "Subscription",
    salesVolume: 120,
    unitPrice: 2500,
    customerGrowthPct: 18,
    revenueGrowthPct: 6,
  },
  {
    id: "rs-2",
    name: "Implementation & Advisory Services",
    offeringType: "Service",
    salesVolume: 20,
    unitPrice: 4500,
    customerGrowthPct: 10,
    revenueGrowthPct: 4,
  },
  {
    id: "rs-3",
    name: "Analytics Add-On Modules",
    offeringType: "Product",
    salesVolume: 85,
    unitPrice: 950,
    customerGrowthPct: 14,
    revenueGrowthPct: 5,
  },
];

const STARTER_EXPENSES: ExpenseLineInput[] = [
  { id: "ex-1", name: "Engineering & Finance Payroll", category: "Salaries", costBehavior: "Fixed", monthlyBudget: 165000, monthlyActual: 162000, annualGrowthPct: 4 },
  { id: "ex-2", name: "Demand Gen & Campaigns", category: "Marketing", costBehavior: "Variable", monthlyBudget: 55000, monthlyActual: 58500, annualGrowthPct: 3 },
  { id: "ex-3", name: "Office Lease", category: "Rent", costBehavior: "Fixed", monthlyBudget: 28000, monthlyActual: 28000, annualGrowthPct: 2 },
  { id: "ex-4", name: "Cloud & SaaS Stack", category: "Software", costBehavior: "Variable", monthlyBudget: 34000, monthlyActual: 35200, annualGrowthPct: 5 },
  { id: "ex-5", name: "Operations & Support", category: "Operations", costBehavior: "Fixed", monthlyBudget: 31000, monthlyActual: 29800, annualGrowthPct: 3 },
  { id: "ex-6", name: "Legal, Accounting & Admin", category: "Administration", costBehavior: "Fixed", monthlyBudget: 19000, monthlyActual: 20400, annualGrowthPct: 2 },
];

const STARTER_DEPARTMENTS: DepartmentInput[] = [
  { id: "dp-1", name: "Engineering", owner: "Park Jin", budget: 2100000, spendingLimit: 2200000, actualSpend: 1944000, approvalStatus: "Approved" },
  { id: "dp-2", name: "Sales & Marketing", owner: "Kim Min", budget: 960000, spendingLimit: 1000000, actualSpend: 1002000, approvalStatus: "Pending Review" },
  { id: "dp-3", name: "Operations", owner: "Lee Seo", budget: 540000, spendingLimit: 560000, actualSpend: 515600, approvalStatus: "Approved" },
  { id: "dp-4", name: "Administration", owner: "Ilyos M.", budget: 396000, spendingLimit: 420000, actualSpend: 400800, approvalStatus: "Draft" },
];

const STARTER_SCENARIOS: ScenarioInput[] = [
  { id: "sc-base", name: "Base Case", kind: "Base", revenueChangePct: 0, expenseChangePct: 0, additionalHires: 0, costPerHireMonthly: 8500 },
  { id: "sc-bull", name: "Bull Case", kind: "Bull", revenueChangePct: 20, expenseChangePct: 8, additionalHires: 4, costPerHireMonthly: 8500 },
  { id: "sc-bear", name: "Bear Case", kind: "Bear", revenueChangePct: -15, expenseChangePct: -6, additionalHires: 0, costPerHireMonthly: 8500 },
];

export function CorporateBudgetBuilder() {

  React.useEffect(() => { fetch("/api/budgets?scope=corporate", { cache: "no-store" }).catch(() => {}); }, []);
  const [activeTab, setActiveTab] = useState<CorpTab>("overview");
  const [period, setPeriod] = useState<ReportingPeriod>("annual");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [startingCash, setStartingCash] = useState<number>(1250000);

  const [streams, setStreams] = useState<RevenueStreamInput[]>(STARTER_REVENUE);
  const [expenses, setExpenses] = useState<ExpenseLineInput[]>(STARTER_EXPENSES);
  const [departments, setDepartments] = useState<DepartmentInput[]>(STARTER_DEPARTMENTS);
  const [scenarios, setScenarios] = useState<ScenarioInput[]>(STARTER_SCENARIOS);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("sc-base");

  // Department form inputs
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptOwner, setNewDeptOwner] = useState("");
  const [newDeptBudget, setNewDeptBudget] = useState("450000");
  const [newDeptLimit, setNewDeptLimit] = useState("475000");
  const [newDeptActual, setNewDeptActual] = useState("120000");
  const [newDeptStatus, setNewDeptStatus] = useState<DepartmentInput["approvalStatus"]>("Draft");

  // Custom scenario inputs
  const [customName, setCustomName] = useState("Custom Plan");
  const [customRevPct, setCustomRevPct] = useState("12");
  const [customExpPct, setCustomExpPct] = useState("5");
  const [customHires, setCustomHires] = useState("2");

  const [errorBanner, setErrorBanner] = useState("");
  const [activeFinancialDatasetName, setActiveFinancialDatasetName] = useState<string | null>(null);
  const [persistenceStatus, setPersistenceStatus] = useState(
    "Demonstration starter inputs loaded — edit any cell with your own data"
  );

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
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.streams) && parsed.streams.length > 0) setStreams(parsed.streams);
      if (Array.isArray(parsed.expenses) && parsed.expenses.length > 0) setExpenses(parsed.expenses);
      if (Array.isArray(parsed.departments) && parsed.departments.length > 0)
        setDepartments(parsed.departments);
      if (Array.isArray(parsed.scenarios) && parsed.scenarios.length > 0) setScenarios(parsed.scenarios);
      if (typeof parsed.startingCash === "number" && Number.isFinite(parsed.startingCash)) {
        setStartingCash(parsed.startingCash);
      }
      setPersistenceStatus("Retrieved saved corporate budget from browser storage");
    } catch {
      // Keep starter values on invalid JSON
    }
  }, []);

  function handleSaveBudget() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ streams, expenses, departments, scenarios, startingCash })
      );
      setPersistenceStatus(
        `Saved budget at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
      );
    } catch {
      setErrorBanner("Unable to save budget in browser storage.");
    }
  }

  function handleRetrieveSaved() {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setErrorBanner("No saved corporate budget found yet.");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.streams)) setStreams(parsed.streams);
      if (Array.isArray(parsed.expenses)) setExpenses(parsed.expenses);
      if (Array.isArray(parsed.departments)) setDepartments(parsed.departments);
      if (Array.isArray(parsed.scenarios)) setScenarios(parsed.scenarios);
      if (typeof parsed.startingCash === "number") setStartingCash(parsed.startingCash);
      setErrorBanner("");
      setPersistenceStatus("Retrieved saved budget from browser storage");
    } catch {
      setErrorBanner("Saved budget data was unreadable.");
    }
  }

  const monthsCount = period === "monthly" ? 1 : period === "quarterly" ? 3 : 12;

  const monthlyTrendData = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const revForecast = streams.reduce((sum, s) => sum + projectStreamMonthly(s, idx), 0);
      const expForecast = expenses.reduce(
        (acc, e) => {
          const p = projectExpenseMonthly(e, idx, 1);
          return {
            budget: acc.budget + p.budget,
            actual: acc.actual + p.actual,
          };
        },
        { budget: 0, actual: 0 }
      );
      return {
        month: `M${idx + 1}`,
        BudgetRevenue: Math.round(revForecast),
        BudgetExpenses: Math.round(expForecast.budget),
        ActualExpenses: Math.round(expForecast.actual),
      };
    });
  }, [streams, expenses]);

  const totals = useMemo(() => {
    const slice = monthlyTrendData.slice(0, monthsCount);
    const budgetedRevenue = slice.reduce((a, m) => a + m.BudgetRevenue, 0);
    const budgetedExpenses = slice.reduce((a, m) => a + m.BudgetExpenses, 0);
    const actualExpenses = slice.reduce((a, m) => a + m.ActualExpenses, 0);
    // Actual revenue is summed from user-entered actual revenue rows or department actuals if entered;
    // here we track budgeted forecast revenue separately from entered actual expenses.
    const ebitda = budgetedRevenue - budgetedExpenses;
    const operatingMarginPct = budgetedRevenue > 0 ? (ebitda / budgetedRevenue) * 100 : 0;
    const expenseVariance = computeVariance(budgetedExpenses, actualExpenses);

    return {
      budgetedRevenue,
      budgetedExpenses,
      actualExpenses,
      ebitda,
      operatingMarginPct,
      expenseVariance,
    };
  }, [monthlyTrendData, monthsCount]);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === selectedScenarioId) ?? scenarios[0],
    [scenarios, selectedScenarioId]
  );

  const scenarioSummary = useMemo(
    () =>
      computeCorporateScenario({
        baseBudgetedRevenue: totals.budgetedRevenue,
        baseActualRevenue: totals.budgetedRevenue,
        baseBudgetedExpenses: totals.budgetedExpenses,
        baseActualExpenses: totals.actualExpenses,
        startingCash,
        monthsInPeriod: monthsCount,
        scenario: activeScenario,
      }),
    [totals, startingCash, monthsCount, activeScenario]
  );

  function addDepartment(e: React.FormEvent) {
    e.preventDefault();
    const b = Number(newDeptBudget);
    const lim = Number(newDeptLimit);
    const act = Number(newDeptActual);
    if (!newDeptName.trim()) {
      setErrorBanner("Department name is required.");
      return;
    }
    if (![b, lim, act].every((n) => Number.isFinite(n) && n >= 0)) {
      setErrorBanner("Department budget, spending limit, and actual spend must be non-negative numbers.");
      return;
    }
    setErrorBanner("");
    setDepartments((prev) => [
      ...prev,
      {
        id: `dp-${Date.now()}`,
        name: newDeptName.trim(),
        owner: newDeptOwner.trim() || "Unassigned",
        budget: b,
        spendingLimit: lim,
        actualSpend: act,
        approvalStatus: newDeptStatus,
      },
    ]);
    setNewDeptName("");
    setNewDeptOwner("");
  }

  function addCustomScenario(e: React.FormEvent) {
    e.preventDefault();
    if (!customName.trim()) {
      setErrorBanner("Enter a name for the custom scenario.");
      return;
    }
    const revPct = Number(customRevPct);
    const expPct = Number(customExpPct);
    const hires = Math.max(0, Math.round(Number(customHires) || 0));
    if (!Number.isFinite(revPct) || !Number.isFinite(expPct)) {
      setErrorBanner("Scenario percentages must be valid numbers.");
      return;
    }
    setErrorBanner("");
    const id = `sc-custom-${Date.now()}`;
    setScenarios((prev) => [
      ...prev,
      {
        id,
        name: customName.trim(),
        kind: "Custom",
        revenueChangePct: revPct,
        expenseChangePct: expPct,
        additionalHires: hires,
        costPerHireMonthly: 8500,
      },
    ]);
    setSelectedScenarioId(id);
  }

  function exportCsv() {
    const rows = [
      ["Reporting Period", period],
      ["Currency", currency],
      ["Budgeted Revenue (Forecast Assumption)", totals.budgetedRevenue.toFixed(2)],
      ["Budgeted Expenses (Forecast Assumption)", totals.budgetedExpenses.toFixed(2)],
      ["Actual Expenses (Entered)", totals.actualExpenses.toFixed(2)],
      ["Expense Variance Amount", totals.expenseVariance.amount.toFixed(2)],
      ["Expense Variance %", `${totals.expenseVariance.pct.toFixed(1)}%`],
      ["EBITDA", totals.ebitda.toFixed(2)],
      ["Operating Margin %", `${totals.operatingMarginPct.toFixed(1)}%`],
      ["Selected Scenario", activeScenario.name],
      ["Scenario EBITDA Impact", scenarioSummary.ebitdaImpact.toFixed(2)],
      ["Scenario Cash-Flow Impact", scenarioSummary.cashFlowImpact.toFixed(2)],
    ];
    const csv = rows.map((r) => `"${r[0]}","${r[1]}"`).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orbistone-corporate-budget-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const esc = (val: string | number) =>
      String(val).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const tableLines = [
      ["Metric", "Amount"],
      ["Budgeted Revenue", totals.budgetedRevenue.toFixed(2)],
      ["Budgeted Expenses", totals.budgetedExpenses.toFixed(2)],
      ["Actual Expenses", totals.actualExpenses.toFixed(2)],
      ["EBITDA", totals.ebitda.toFixed(2)],
      ["Operating Margin %", `${totals.operatingMarginPct.toFixed(1)}%`],
      ["Scenario Cash-Flow Impact", scenarioSummary.cashFlowImpact.toFixed(2)],
    ];
    const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Corporate Budget">
    <Table>
      ${tableLines
        .map(
          (row) =>
            `<Row>${row
              .map((cell) => `<Cell><Data ss:Type="String">${esc(cell)}</Data></Cell>`)
              .join("")}</Row>`
        )
        .join("")}
    </Table>
  </Worksheet>
</Workbook>`;
    const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orbistone-corporate-budget-${period}.xls`;
    a.click();
    URL.revokeObjectURL(url);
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
        title="Corporate Budget Builder (FP&A)"
        subtitle="Company revenue drivers, fixed/variable expenses, department limits, and scenario modeling."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <DataSourceTag origin="DEMO" label="Starter Demo Inputs · Separate Actuals vs. Forecast" />
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="USD">USD ($)</option>
              <option value="KRW">KRW (₩)</option>
              <option value="EUR">EUR (€)</option>
            </select>
            <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 text-xs">
              {(["monthly", "quarterly", "annual"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-md px-2.5 py-1 font-semibold capitalize transition ${
                    period === p
                      ? "bg-[#2563EB] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveBudget}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold hover:opacity-90"
            >
              Save
            </button>
            <button
              type="button"
              onClick={handleRetrieveSaved}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold hover:opacity-90"
            >
              Retrieve
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 text-xs font-semibold hover:opacity-90"
            >
              CSV
            </button>
            <button
              type="button"
              onClick={exportExcel}
              className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
            >
              Excel
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Corporate Budget Builder Tabs">
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "revenue", label: "Revenue" },
                { id: "expenses", label: "Expenses" },
                { id: "departments", label: "Departments" },
                { id: "scenarios", label: "Scenarios" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === t.id
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">{persistenceStatus}</span>
        </div>
        {errorBanner ? (
          <p className="mt-3 text-xs font-medium text-[#DC2626]">{errorBanner}</p>
        ) : null}
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label={`Budgeted Revenue (${period})`}
          value={formatMoney(totals.budgetedRevenue, currency)}
          subtext="Forecast assumption from Revenue tab"
          badge={<Badge variant="primary">Forecast</Badge>}
        />
        <MetricTile
          label={`Budgeted vs. Actual Expenses`}
          value={formatMoney(totals.budgetedExpenses, currency)}
          delta={`${totals.expenseVariance.amount >= 0 ? "+" : ""}${formatMoney(
            totals.expenseVariance.amount,
            currency
          )} (${totals.expenseVariance.pct.toFixed(1)}%)`}
          trend={totals.expenseVariance.amount >= 0 ? "up" : "down"}
          subtext={`Actual entered: ${formatMoney(totals.actualExpenses, currency)}`}
        />
        <MetricTile
          label={`EBITDA (${period})`}
          value={formatMoney(totals.ebitda, currency)}
          subtext={`Operating Margin: ${totals.operatingMarginPct.toFixed(1)}%`}
          trend={totals.ebitda >= 0 ? "up" : "down"}
          delta={totals.ebitda >= 0 ? "Positive" : "Negative"}
        />
        <MetricTile
          label={`Scenario Cash Impact (${activeScenario.name})`}
          value={`${scenarioSummary.cashFlowImpact >= 0 ? "+" : ""}${formatMoney(
            scenarioSummary.cashFlowImpact,
            currency
          )}`}
          subtext={`EBITDA Impact: ${formatMoney(scenarioSummary.ebitdaImpact, currency)}`}
          trend={scenarioSummary.ebitdaImpact >= 0 ? "up" : "down"}
          delta="Hypothetical"
        />
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card
            title="Budget vs. Actual & Monthly Financial Trends"
            subtitle="Monthly forecast revenue vs. budgeted & actual expenses."
          >
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrendData} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(val) => formatMoney(Number(val) || 0, currency)} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="BudgetRevenue" name="Budgeted Revenue" fill="#16A34A" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="BudgetExpenses" name="Budgeted Expenses" fill="#2563EB" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="ActualExpenses" name="Actual Expenses" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card
            title="Department Spending & AI Budget Summary"
            subtitle="Deterministic summary computed solely from current inputs."
          >
            <div className="space-y-2.5 text-xs">
              {departments.map((d) => {
                const v = computeVariance(d.budget, d.actualSpend);
                return (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2.5"
                  >
                    <div>
                      <p className="font-semibold">{d.name}</p>
                      <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                        Actual {formatMoney(d.actualSpend, currency)} / Budget{" "}
                        {formatMoney(d.budget, currency)}
                      </p>
                    </div>
                    <div className="text-right font-mono">
                      <span className={v.amount >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"}>
                        {v.amount >= 0 ? "+" : ""}
                        {formatMoney(v.amount, currency)} ({v.pct.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/10 p-3.5 leading-relaxed">
                <p className="font-semibold text-[#2563EB]">AI Budget Summary (Input-Driven)</p>
                <p className="mt-1">
                  For the <span className="font-semibold">{period}</span> period, budgeted revenue is{" "}
                  <span className="font-mono font-semibold">
                    {formatMoney(totals.budgetedRevenue, currency)}
                  </span>{" "}
                  and budgeted expenses are{" "}
                  <span className="font-mono font-semibold">
                    {formatMoney(totals.budgetedExpenses, currency)}
                  </span>
                  , resulting in EBITDA of{" "}
                  <span className="font-mono font-semibold">
                    {formatMoney(totals.ebitda, currency)}
                  </span>{" "}
                  ({totals.operatingMarginPct.toFixed(1)}% operating margin). Entered actual expenses
                  are{" "}
                  <span className="font-mono font-semibold">
                    {formatMoney(totals.actualExpenses, currency)}
                  </span>
                  .
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "revenue" && (
        <Card
          title="Revenue Streams, Products, Services & Growth Assumptions"
          subtitle="Configure sales volume, pricing, customer growth, and revenue growth assumptions."
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-2.5 font-sans">Stream</th>
                  <th className="px-3 py-2.5 font-sans">Type</th>
                  <th className="px-3 py-2.5 text-right">Volume/mo</th>
                  <th className="px-3 py-2.5 text-right">Unit Price</th>
                  <th className="px-3 py-2.5 text-right">Cust Growth %</th>
                  <th className="px-3 py-2.5 text-right">Rev Growth %</th>
                  <th className="px-3 py-2.5 text-right">Monthly M1</th>
                  <th className="px-4 py-2.5 text-right">Annual (12M)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {streams.map((s) => {
                  const m1 = projectStreamMonthly(s, 0);
                  const annual = Array.from({ length: 12 }, (_, idx) =>
                    projectStreamMonthly(s, idx)
                  ).reduce((a, b) => a + b, 0);

                  return (
                    <tr key={s.id}>
                      <td className="px-4 py-2 font-sans font-semibold">{s.name}</td>
                      <td className="px-3 py-2 font-sans">{s.offeringType}</td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          value={s.salesVolume}
                          onChange={(e) => {
                            const v = Math.max(0, Number(e.target.value) || 0);
                            setStreams((prev) =>
                              prev.map((item) =>
                                item.id === s.id ? { ...item, salesVolume: v } : item
                              )
                            );
                          }}
                          className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          value={s.unitPrice}
                          onChange={(e) => {
                            const v = Math.max(0, Number(e.target.value) || 0);
                            setStreams((prev) =>
                              prev.map((item) =>
                                item.id === s.id ? { ...item, unitPrice: v } : item
                              )
                            );
                          }}
                          className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          step="0.5"
                          value={s.customerGrowthPct}
                          onChange={(e) => {
                            const v = Number(e.target.value) || 0;
                            setStreams((prev) =>
                              prev.map((item) =>
                                item.id === s.id ? { ...item, customerGrowthPct: v } : item
                              )
                            );
                          }}
                          className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          step="0.5"
                          value={s.revenueGrowthPct}
                          onChange={(e) => {
                            const v = Number(e.target.value) || 0;
                            setStreams((prev) =>
                              prev.map((item) =>
                                item.id === s.id ? { ...item, revenueGrowthPct: v } : item
                              )
                            );
                          }}
                          className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">{formatMoney(m1, currency)}</td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {formatMoney(annual, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "expenses" && (
        <Card
          title="Expenses — Salaries, Marketing, Rent, Software, Operations & Administration"
          subtitle="Track Fixed vs. Variable expenses across monthly budgets, actuals, and annual assumptions."
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-2.5 font-sans">Line Item</th>
                  <th className="px-3 py-2.5 font-sans">Category</th>
                  <th className="px-3 py-2.5 font-sans">Behavior</th>
                  <th className="px-3 py-2.5 text-right">Budget/mo</th>
                  <th className="px-3 py-2.5 text-right">Actual/mo</th>
                  <th className="px-3 py-2.5 text-right">Annual (12M)</th>
                  <th className="px-4 py-2.5 text-right">Variance ($ / %)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {expenses.map((item) => {
                  const v = computeVariance(item.monthlyBudget, item.monthlyActual);
                  const annualBudget = Array.from({ length: 12 }, (_, idx) =>
                    projectExpenseMonthly(item, idx, 1).budget
                  ).reduce((a, b) => a + b, 0);

                  return (
                    <tr key={item.id}>
                      <td className="px-4 py-2 font-sans font-semibold">{item.name}</td>
                      <td className="px-3 py-2 font-sans">{item.category}</td>
                      <td className="px-3 py-2 font-sans">
                        <Badge variant={item.costBehavior === "Fixed" ? "neutral" : "primary"}>
                          {item.costBehavior}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          value={item.monthlyBudget}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setExpenses((prev) =>
                              prev.map((x) => (x.id === item.id ? { ...x, monthlyBudget: val } : x))
                            );
                          }}
                          className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          value={item.monthlyActual}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setExpenses((prev) =>
                              prev.map((x) => (x.id === item.id ? { ...x, monthlyActual: val } : x))
                            );
                          }}
                          className="w-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right"
                        />
                      </td>
                      <td className="px-3 py-2 text-right">
                        {formatMoney(annualBudget, currency)}
                      </td>
                      <td
                        className={`px-4 py-2 text-right font-semibold ${
                          v.amount >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                        }`}
                      >
                        {v.amount >= 0 ? "+" : ""}
                        {formatMoney(v.amount, currency)} ({v.pct.toFixed(1)}%)
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "departments" && (
        <Card
          title="Departments, Budgets, Spending Limits & Approval Status"
          subtitle="Create departments, assign budgets and limits, compare actual spend, and track approvals."
        >
          <form onSubmit={addDepartment} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-6 text-xs">
            <input
              type="text"
              placeholder="Department name"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
            />
            <input
              type="text"
              placeholder="Owner"
              value={newDeptOwner}
              onChange={(e) => setNewDeptOwner(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
            />
            <input
              type="number"
              min="0"
              placeholder="Budget"
              value={newDeptBudget}
              onChange={(e) => setNewDeptBudget(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono"
            />
            <input
              type="number"
              min="0"
              placeholder="Spending limit"
              value={newDeptLimit}
              onChange={(e) => setNewDeptLimit(e.target.value)}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 font-mono"
            />
            <select
              value={newDeptStatus}
              onChange={(e) =>
                setNewDeptStatus(e.target.value as DepartmentInput["approvalStatus"])
              }
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5"
            >
              <option value="Draft">Draft</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Approved">Approved</option>
            </select>
            <button
              type="submit"
              className="rounded-lg bg-[#2563EB] px-3 py-1.5 font-semibold text-white hover:opacity-95"
            >
              + Create Dept
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="py-2 font-sans">Department</th>
                  <th className="py-2 font-sans">Owner</th>
                  <th className="py-2 text-right">Budget</th>
                  <th className="py-2 text-right">Limit</th>
                  <th className="py-2 text-right">Actual Spend</th>
                  <th className="py-2 text-right">Variance ($ / %)</th>
                  <th className="py-2 font-sans">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {departments.map((d) => {
                  const v = computeVariance(d.budget, d.actualSpend);
                  const overLimit = d.actualSpend > d.spendingLimit;
                  return (
                    <tr key={d.id}>
                      <td className="py-2 font-sans font-semibold">{d.name}</td>
                      <td className="py-2 font-sans">{d.owner}</td>
                      <td className="py-2 text-right">{formatMoney(d.budget, currency)}</td>
                      <td className="py-2 text-right">{formatMoney(d.spendingLimit, currency)}</td>
                      <td className="py-2 text-right">
                        <input
                          type="number"
                          min="0"
                          value={d.actualSpend}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setDepartments((prev) =>
                              prev.map((item) =>
                                item.id === d.id ? { ...item, actualSpend: val } : item
                              )
                            );
                          }}
                          className={`w-28 rounded border px-2 py-1 text-right ${
                            overLimit
                              ? "border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-muted)]"
                          }`}
                        />
                      </td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          v.amount >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                        }`}
                      >
                        {v.amount >= 0 ? "+" : ""}
                        {formatMoney(v.amount, currency)} ({v.pct.toFixed(1)}%)
                      </td>
                      <td className="py-2 font-sans">
                        <select
                          value={d.approvalStatus}
                          onChange={(e) => {
                            const st = e.target.value as DepartmentInput["approvalStatus"];
                            setDepartments((prev) =>
                              prev.map((item) =>
                                item.id === d.id ? { ...item, approvalStatus: st } : item
                              )
                            );
                          }}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-xs"
                        >
                          <option value="Draft">Draft</option>
                          <option value="Pending Review">Pending Review</option>
                          <option value="Approved">Approved</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "scenarios" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card
            title="Base, Bull, Bear & Custom Scenarios"
            subtitle="Adjust revenue changes, expense changes, hiring, and starting cash."
          >
            <div className="mb-4 flex flex-wrap gap-2">
              {scenarios.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    sc.id === activeScenario.id
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-muted)]"
                  }`}
                >
                  {sc.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium">Revenue Change (%)</label>
                <input
                  type="number"
                  step="1"
                  value={activeScenario.revenueChangePct}
                  onChange={(e) => {
                    const v = Number(e.target.value) || 0;
                    setScenarios((prev) =>
                      prev.map((s) =>
                        s.id === activeScenario.id ? { ...s, revenueChangePct: v } : s
                      )
                    );
                  }}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium">Expense Change (%)</label>
                <input
                  type="number"
                  step="1"
                  value={activeScenario.expenseChangePct}
                  onChange={(e) => {
                    const v = Number(e.target.value) || 0;
                    setScenarios((prev) =>
                      prev.map((s) =>
                        s.id === activeScenario.id ? { ...s, expenseChangePct: v } : s
                      )
                    );
                  }}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium">Additional Hires</label>
                <input
                  type="number"
                  min="0"
                  value={activeScenario.additionalHires}
                  onChange={(e) => {
                    const v = Math.max(0, Math.round(Number(e.target.value) || 0));
                    setScenarios((prev) =>
                      prev.map((s) =>
                        s.id === activeScenario.id ? { ...s, additionalHires: v } : s
                      )
                    );
                  }}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium">Starting Cash</label>
                <input
                  type="number"
                  min="0"
                  step="10000"
                  value={startingCash}
                  onChange={(e) => setStartingCash(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5 font-mono"
                />
              </div>
            </div>

            <form
              onSubmit={addCustomScenario}
              className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs"
            >
              <p className="font-semibold">Create Custom Scenario</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Name"
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1"
                />
                <input
                  type="number"
                  value={customRevPct}
                  onChange={(e) => setCustomRevPct(e.target.value)}
                  placeholder="Rev %"
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 font-mono"
                />
                <input
                  type="number"
                  value={customExpPct}
                  onChange={(e) => setCustomExpPct(e.target.value)}
                  placeholder="Exp %"
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 font-mono"
                />
                <button
                  type="submit"
                  className="rounded bg-[#2563EB] px-2.5 py-1 font-semibold text-white"
                >
                  Add Scenario
                </button>
              </div>
            </form>
          </Card>

          <Card
            title={`Scenario Output — ${activeScenario.name}`}
            subtitle="Hypothetical sensitivity projection (assumptions and limitations apply)."
          >
            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between border-b border-[var(--border-subtle)] py-1.5">
                <span className="font-sans text-[var(--text-secondary)]">Scenario Revenue</span>
                <span className="font-semibold">
                  {formatMoney(scenarioSummary.budgetedRevenue, currency)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-subtle)] py-1.5">
                <span className="font-sans text-[var(--text-secondary)]">Scenario Expenses</span>
                <span className="font-semibold">
                  {formatMoney(scenarioSummary.budgetedExpenses, currency)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-subtle)] py-1.5">
                <span className="font-sans text-[var(--text-secondary)]">Scenario EBITDA</span>
                <span className="font-semibold">
                  {formatMoney(scenarioSummary.ebitda, currency)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-subtle)] py-1.5">
                <span className="font-sans text-[var(--text-secondary)]">EBITDA Impact vs. Base</span>
                <span
                  className={`font-semibold ${
                    scenarioSummary.ebitdaImpact >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                  }`}
                >
                  {scenarioSummary.ebitdaImpact >= 0 ? "+" : ""}
                  {formatMoney(scenarioSummary.ebitdaImpact, currency)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[var(--border-subtle)] py-1.5">
                <span className="font-sans text-[var(--text-secondary)]">Cash-Flow Impact</span>
                <span
                  className={`font-semibold ${
                    scenarioSummary.cashFlowImpact >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                  }`}
                >
                  {scenarioSummary.cashFlowImpact >= 0 ? "+" : ""}
                  {formatMoney(scenarioSummary.cashFlowImpact, currency)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="font-sans text-[var(--text-secondary)]">Projected Cash Balance</span>
                <span className="font-semibold">
                  {formatMoney(scenarioSummary.projectedCashBalance, currency)}
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
