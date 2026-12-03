"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { CorporateFileWorkspace } from "@/components/corporate-finance/CorporateFileWorkspace";

interface BudgetDeptRow {
  id: string;
  department: string;
  q1BudgetM: number;
  q2BudgetM: number;
  q3BudgetM: number;
  q4BudgetM: number;
  actualYtdM: number;
}

const INITIAL_BUDGET: BudgetDeptRow[] = [
  { id: "eng", department: "Engineering & R&D", q1BudgetM: 3.4, q2BudgetM: 3.6, q3BudgetM: 3.8, q4BudgetM: 4.0, actualYtdM: 10.6 },
  { id: "gtm", department: "Sales & Marketing", q1BudgetM: 2.5, q2BudgetM: 2.7, q3BudgetM: 2.9, q4BudgetM: 3.1, actualYtdM: 8.2 },
  { id: "ga", department: "General & Administrative", q1BudgetM: 1.4, q2BudgetM: 1.45, q3BudgetM: 1.5, q4BudgetM: 1.55, actualYtdM: 4.3 },
  { id: "infra", department: "Cloud & Infrastructure", q1BudgetM: 1.2, q2BudgetM: 1.3, q3BudgetM: 1.4, q4BudgetM: 1.5, actualYtdM: 3.8 },
];

export function CorporateFinancePageView() {
  const [caseMode, setCaseMode] = useState<"Base" | "Bull" | "Bear">("Base");
  const [activeTab, setActiveTab] = useState<"overview" | "budget" | "statements">("overview");

  // Forecast & 3-statement drivers (hypothetical/forecast inputs)
  const [revGrowthPct, setRevGrowthPct] = useState<number>(14.5);
  const [grossMarginPct, setGrossMarginPct] = useState<number>(64.5);
  const [opexRatioPct, setOpexRatioPct] = useState<number>(38.0);
  const [baseRevenueM, setBaseRevenueM] = useState<number>(48.0);
  const [startingCashM, setStartingCashM] = useState<number>(18.4);

  // Editable budget rows
  const [budgetRows, setBudgetRows] = useState<BudgetDeptRow[]>(INITIAL_BUDGET);

  const caseFactor = caseMode === "Bull" ? 1.12 : caseMode === "Bear" ? 0.88 : 1.0;

  const modelSummary = useMemo(() => {
    const projectedRevenue = baseRevenueM * (1 + (revGrowthPct / 100) * caseFactor);
    const grossProfit = projectedRevenue * (grossMarginPct / 100);
    const opex = projectedRevenue * (opexRatioPct / 100);
    const ebitda = grossProfit - opex + projectedRevenue * 0.04;
    const netIncome = ebitda * 0.72;
    const operatingCashFlow = netIncome + projectedRevenue * 0.04 - projectedRevenue * 0.03;
    const endingCash = startingCashM + operatingCashFlow;
    const monthlyBurn = Math.max(0.5, (opex - grossProfit) / 12);
    const runwayMonths = operatingCashFlow >= 0 ? 36 : Number((endingCash / monthlyBurn).toFixed(1));

    const threeStatementRows = [
      {
        line: "Revenue (Forecast)",
        incomeStmtM: projectedRevenue,
        balanceSheetM: projectedRevenue * 0.14,
        cashFlowM: projectedRevenue,
      },
      {
        line: "Gross Profit / Working Capital",
        incomeStmtM: grossProfit,
        balanceSheetM: -(projectedRevenue * 0.03),
        cashFlowM: -(projectedRevenue * 0.03),
      },
      {
        line: "Operating Expenses (OpEx)",
        incomeStmtM: -opex,
        balanceSheetM: startingCashM,
        cashFlowM: -opex,
      },
      {
        line: "EBITDA",
        incomeStmtM: ebitda,
        balanceSheetM: endingCash,
        cashFlowM: operatingCashFlow,
      },
      {
        line: "Net Income / Ending Cash",
        incomeStmtM: netIncome,
        balanceSheetM: endingCash,
        cashFlowM: endingCash,
      },
    ];

    return {
      projectedRevenue,
      grossProfit,
      opex,
      ebitda,
      netIncome,
      operatingCashFlow,
      endingCash,
      runwayMonths,
      threeStatementRows,
    };
  }, [baseRevenueM, revGrowthPct, grossMarginPct, opexRatioPct, startingCashM, caseFactor]);

  const budgetTotals = useMemo(() => {
    const totalBudget = budgetRows.reduce(
      (acc, r) => acc + r.q1BudgetM + r.q2BudgetM + r.q3BudgetM + r.q4BudgetM,
      0
    );
    const q1ToQ3Budget = budgetRows.reduce(
      (acc, r) => acc + r.q1BudgetM + r.q2BudgetM + r.q3BudgetM,
      0
    );
    const totalActualYtd = budgetRows.reduce((acc, r) => acc + r.actualYtdM, 0);
    const varianceM = q1ToQ3Budget - totalActualYtd;
    return { totalBudget, q1ToQ3Budget, totalActualYtd, varianceM };
  }, [budgetRows]);

  const updateBudgetCell = (
    id: string,
    field: "q1BudgetM" | "q2BudgetM" | "q3BudgetM" | "q4BudgetM" | "actualYtdM",
    val: number
  ) => {
    setBudgetRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: Number.isFinite(val) ? val : 0 } : row))
    );
  };

  const exportBudgetCsv = () => {
    const header = "Department,Q1 ($M),Q2 ($M),Q3 ($M),Q4 ($M),Annual Budget ($M),Actual YTD ($M),Variance vs Q1-Q3 ($M)";
    const lines = budgetRows.map((r) => {
      const annual = r.q1BudgetM + r.q2BudgetM + r.q3BudgetM + r.q4BudgetM;
      const q1q3 = r.q1BudgetM + r.q2BudgetM + r.q3BudgetM;
      const variance = q1q3 - r.actualYtdM;
      return `"${r.department}",${r.q1BudgetM.toFixed(2)},${r.q2BudgetM.toFixed(2)},${r.q3BudgetM.toFixed(2)},${r.q4BudgetM.toFixed(2)},${annual.toFixed(2)},${r.actualYtdM.toFixed(2)},${variance.toFixed(2)}`;
    });
    const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orbistone-department-budget.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const statementColumns: TableColumn<{
    line: string;
    incomeStmtM: number;
    balanceSheetM: number;
    cashFlowM: number;
  }>[] = [
    { key: "line", header: "Line Item", render: (r) => <span className="font-semibold">{r.line}</span> },
    {
      key: "is",
      header: "Income Stmt ($M)",
      align: "right",
      render: (r) => <span className="font-mono">${r.incomeStmtM.toFixed(1)}M</span>,
    },
    {
      key: "bs",
      header: "Balance Sheet ($M)",
      align: "right",
      render: (r) => <span className="font-mono">${r.balanceSheetM.toFixed(1)}M</span>,
    },
    {
      key: "cf",
      header: "Cash Flow ($M)",
      align: "right",
      render: (r) => <span className="font-mono">${r.cashFlowM.toFixed(1)}M</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <Card
        title="08 · Corporate Finance & FP&A Suite"
        subtitle="Corporate budgeting, variance analysis, cash flow planning, forecast models, and upload-based financial data analysis"
        action={
          <div className="flex items-center gap-2">
            <DataSourceTag origin="DEMO" label="Forecast assumptions only" />
            <div className="flex gap-1 rounded-lg bg-[var(--bg-muted)] p-1 text-xs">
              {(["Base", "Bull", "Bear"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCaseMode(mode)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    caseMode === mode
                      ? "bg-[#2563EB] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Finance & Cash Flow Overview" },
            { id: "budget", label: "Budget Builder & Variance" },
            { id: "statements", label: "3-Statement Forecast Model" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      <CorporateFileWorkspace />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Forecast Revenue"
          value={`$${modelSummary.projectedRevenue.toFixed(1)}M`}
          delta={`${caseMode} Case`}
          trend="up"
          subtext={`Gross Margin: ${grossMarginPct.toFixed(1)}% · Hypothetical forecast`}
          badge={<Badge variant="primary">Forecast</Badge>}
        />
        <MetricTile
          label="Forecast EBITDA"
          value={`$${modelSummary.ebitda.toFixed(1)}M`}
          subtext={`Net Income: $${modelSummary.netIncome.toFixed(1)}M`}
        />
        <MetricTile
          label="Ending Cash Balance"
          value={`$${modelSummary.endingCash.toFixed(1)}M`}
          subtext={`OCF: ${modelSummary.operatingCashFlow >= 0 ? "+" : ""}$${modelSummary.operatingCashFlow.toFixed(1)}M`}
          trend={modelSummary.operatingCashFlow >= 0 ? "up" : "down"}
          delta={modelSummary.operatingCashFlow >= 0 ? "Cash Positive" : "Net Burn"}
        />
        <MetricTile
          label="Budget Variance (Q1–Q3)"
          value={`${budgetTotals.varianceM >= 0 ? "+" : ""}$${budgetTotals.varianceM.toFixed(1)}M`}
          subtext={`Annual Budget: $${budgetTotals.totalBudget.toFixed(1)}M · Runway: ${modelSummary.runwayMonths}m`}
          trend={budgetTotals.varianceM >= 0 ? "up" : "down"}
          delta={budgetTotals.varianceM >= 0 ? "Favorable" : "Over Plan"}
        />
      </div>

      {activeTab === "overview" && (
        <Card
          title="Forecast Drivers & Cash Flow Planning"
          subtitle="Adjust assumptions below to see hypothetical P&L, cash flow, and runway impacts"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
            <div>
              <label className="block font-medium">Base Revenue ($M)</label>
              <input
                type="number"
                step="1"
                value={baseRevenueM}
                onChange={(e) => setBaseRevenueM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Revenue Growth (%)</label>
              <input
                type="number"
                step="0.5"
                value={revGrowthPct}
                onChange={(e) => setRevGrowthPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Gross Margin (%)</label>
              <input
                type="number"
                step="0.5"
                value={grossMarginPct}
                onChange={(e) => setGrossMarginPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">OpEx Ratio (% Rev)</label>
              <input
                type="number"
                step="0.5"
                value={opexRatioPct}
                onChange={(e) => setOpexRatioPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Starting Cash ($M)</label>
              <input
                type="number"
                step="0.5"
                value={startingCashM}
                onChange={(e) => setStartingCashM(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-1.5"
              />
            </div>
          </div>
        </Card>
      )}

      {activeTab === "budget" && (
        <Card
          title="Spreadsheet Budget Builder & Variance Analysis"
          subtitle="Edit quarterly budget cells ($M) and YTD actuals to compute variance"
          action={
            <button
              type="button"
              onClick={exportBudgetCsv}
              className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
            >
              Export CSV
            </button>
          }
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-2.5 font-sans">Department</th>
                  <th className="px-3 py-2.5 text-right">Q1</th>
                  <th className="px-3 py-2.5 text-right">Q2</th>
                  <th className="px-3 py-2.5 text-right">Q3</th>
                  <th className="px-3 py-2.5 text-right">Q4</th>
                  <th className="px-3 py-2.5 text-right">Annual</th>
                  <th className="px-3 py-2.5 text-right">Actual YTD</th>
                  <th className="px-4 py-2.5 text-right">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {budgetRows.map((row) => {
                  const annual = row.q1BudgetM + row.q2BudgetM + row.q3BudgetM + row.q4BudgetM;
                  const q1q3 = row.q1BudgetM + row.q2BudgetM + row.q3BudgetM;
                  const variance = q1q3 - row.actualYtdM;
                  return (
                    <tr key={row.id}>
                      <td className="px-4 py-2 font-sans font-semibold">{row.department}</td>
                      {(["q1BudgetM", "q2BudgetM", "q3BudgetM", "q4BudgetM", "actualYtdM"] as const).map(
                        (field) => (
                          <td key={field} className="px-2 py-1.5 text-right">
                            <input
                              type="number"
                              step="0.1"
                              value={row[field]}
                              onChange={(e) => updateBudgetCell(row.id, field, Number(e.target.value))}
                              className="w-20 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-right font-mono text-xs"
                            />
                          </td>
                        )
                      )}
                      <td className="px-3 py-2 text-right font-semibold">${annual.toFixed(1)}M</td>
                      <td
                        className={`px-4 py-2 text-right font-semibold ${
                          variance >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                        }`}
                      >
                        {variance >= 0 ? "+" : ""}
                        ${variance.toFixed(1)}M
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === "statements" && (
        <Card
          title="Three-Statement Forecast Schedule ($M)"
          subtitle={`Hypothetical ${caseMode} case projection — assumptions and limitations apply`}
          noPadding
        >
          <DataTable
            columns={statementColumns}
            rows={modelSummary.threeStatementRows}
            rowKey={(r) => r.line}
          />
        </Card>
      )}

    </div>
  );
}
