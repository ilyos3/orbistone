"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import { Plus, Trash2, Download } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import {
  computePersonalPeriodTotals,
  computeVariance,
  formatMoney,
  type CurrencyCode,
} from "@/lib/finance/budgetEngine";

interface BudgetCategory {
  id: string;
  name: string;
  planned: number;
  spent: number;
}

interface MonthlyBudget {
  income: number;
  categories: BudgetCategory[];
}

const STORAGE_KEY = "orbistone_monthly_budget_v1";
const CHART_COLORS = ["#38bdf8", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#f97316", "#94a3b8"];

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function makeDefaultBudget(): MonthlyBudget {
  return {
    income: 0,
    categories: ["Rent", "Food", "Transport", "Utilities", "Health", "Subscriptions", "Other"].map(
      (name, index) => ({ id: `category-${index}`, name, planned: 0, spent: 0 })
    ),
  };
}

function subscribeToBudget(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("orbistone-budget-update", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("orbistone-budget-update", callback);
  };
}

function getBudgetSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY);
}

function getServerBudgetSnapshot() {
  return null;
}

function parseBudgets(snapshot: string | null): Record<string, MonthlyBudget> {
  if (!snapshot) return {};
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, MonthlyBudget>)
      : {};
  } catch {
    return {};
  }
}

export function BudgetPlanner() {
  const [month, setMonth] = useState(currentMonth);
  const [viewMode, setViewMode] = useState<"monthly" | "annual">("monthly");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [validationMsg, setValidationMsg] = useState("");

  const storedBudgets = useSyncExternalStore(
    subscribeToBudget,
    getBudgetSnapshot,
    getServerBudgetSnapshot
  );
  const budgets = useMemo(() => parseBudgets(storedBudgets), [storedBudgets]);
  const [newCategory, setNewCategory] = useState("");

  const budget = budgets[month] ?? makeDefaultBudget();
  const totalPlannedMonthly = budget.categories.reduce((total, c) => total + c.planned, 0);
  const totalSpentMonthly = budget.categories.reduce((total, c) => total + c.spent, 0);

  const periodTotals = useMemo(
    () =>
      computePersonalPeriodTotals({
        monthlyIncome: budget.income,
        plannedMonthly: totalPlannedMonthly,
        spentMonthly: totalSpentMonthly,
        viewMode,
      }),
    [budget.income, totalPlannedMonthly, totalSpentMonthly, viewMode]
  );

  const periodScale = viewMode === "annual" ? 12 : 1;

  const chartData = useMemo(
    () =>
      budget.categories
        .filter((category) => category.spent > 0)
        .map((category) => ({
          ...category,
          displaySpent: category.spent * periodScale,
        })),
    [budget.categories, periodScale]
  );

  const historicalMonths = useMemo(() => {
    const keys = Object.keys(budgets).sort();
    return keys.map((mKey) => {
      const entry = budgets[mKey];
      const spent = entry.categories.reduce((acc, c) => acc + (c.spent || 0), 0);
      const planned = entry.categories.reduce((acc, c) => acc + (c.planned || 0), 0);
      const net = (entry.income || 0) - spent;
      return { month: mKey, income: entry.income || 0, planned, spent, net };
    });
  }, [budgets]);

  function updateMonth(update: (current: MonthlyBudget) => MonthlyBudget) {
    const next = {
      ...budgets,
      [month]: update(budgets[month] ?? makeDefaultBudget()),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("orbistone-budget-update"));
  }

  function updateCategory(id: string, field: "name" | "planned" | "spent", value: string) {
    updateMonth((current) => ({
      ...current,
      categories: current.categories.map((category) => {
        if (category.id !== id) return category;
        if (field === "name") return { ...category, name: value };
        const parsed = Number(value);
        if (!Number.isFinite(parsed) || parsed < 0) {
          setValidationMsg("Amounts must be non-negative numbers.");
          return category;
        }
        setValidationMsg("");
        return { ...category, [field]: parsed };
      }),
    }));
  }

  function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name) {
      setValidationMsg("Enter a category name before adding.");
      return;
    }
    setValidationMsg("");
    updateMonth((current) => ({
      ...current,
      categories: [...current.categories, { id: `custom-${Date.now()}`, name, planned: 0, spent: 0 }],
    }));
    setNewCategory("");
  }

  function removeCategory(id: string) {
    updateMonth((current) => ({
      ...current,
      categories: current.categories.filter((category) => category.id !== id),
    }));
  }

  function exportCsv() {
    const headers = [
      "Period Mode",
      "Selected Month",
      "Currency",
      "Category",
      `Planned (${viewMode})`,
      `Actual Spent (${viewMode})`,
      "Variance Amount",
      "Variance %",
      "Budget Progress %",
    ];
    const rows = budget.categories.map((c) => {
      const p = c.planned * periodScale;
      const a = c.spent * periodScale;
      const v = computeVariance(p, a);
      const prog = p > 0 ? (a / p) * 100 : 0;
      return [
        viewMode,
        month,
        currency,
        `"${c.name.replaceAll('"', '""')}"`,
        p.toFixed(2),
        a.toFixed(2),
        v.amount.toFixed(2),
        `${v.pct.toFixed(1)}%`,
        `${prog.toFixed(1)}%`,
      ].join(",");
    });
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orbistone-personal-budget-${month}-${viewMode}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-w-0 space-y-6 overflow-x-clip">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
              Personal Budget Planner · Individual Income &amp; Expenses
            </p>
            <DataSourceTag origin="DEMO" label="User-Entered Data · Local Persistence" />
          </div>
          <h1 className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            Personal Budget Planner
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track individual income, planned expenses, actual spending, variance, and savings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-0.5 text-xs">
            {(["monthly", "annual"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-md px-2.5 py-1.5 font-semibold capitalize transition ${
                  viewMode === mode
                    ? "bg-[#2563EB] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="USD">USD ($)</option>
            <option value="KRW">KRW (₩)</option>
            <option value="EUR">EUR (€)</option>
          </select>

          <label className="text-xs font-medium text-[var(--text-secondary)]">
            <span className="sr-only">Month</span>
            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value || currentMonth())}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
          </label>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <Card
        title={`${viewMode === "annual" ? "Annualized" : "Monthly"} Income`}
        subtitle="Enter your monthly take-home income; annual view scales by 12 months."
      >
        <label className="block max-w-xs text-xs font-medium text-[var(--text-secondary)]">
          Monthly Income ({currency})
          <div className="mt-1 flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 focus-within:border-[#2563EB]">
            <input
              aria-label="Monthly income"
              type="number"
              min="0"
              step="0.01"
              value={budget.income || ""}
              onChange={(event) => {
                const val = Number(event.target.value);
                if (!Number.isFinite(val) || val < 0) {
                  setValidationMsg("Income must be zero or greater.");
                  return;
                }
                setValidationMsg("");
                updateMonth((current) => ({ ...current, income: val }));
              }}
              placeholder="0.00"
              className="w-full bg-transparent py-2 text-sm font-mono text-[var(--text-primary)] outline-none"
            />
          </div>
        </label>
        {validationMsg ? (
          <p className="mt-2 text-xs font-medium text-[#DC2626]">{validationMsg}</p>
        ) : null}
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label={`${viewMode === "annual" ? "Annual" : "Monthly"} Income`}
          value={formatMoney(periodTotals.income, currency)}
          subtext={viewMode === "annual" ? "12x monthly income" : "Selected month take-home"}
        />
        <MetricTile
          label="Planned Expenses"
          value={formatMoney(periodTotals.planned, currency)}
          subtext={`${periodTotals.utilizationPct.toFixed(1)}% of plan used`}
        />
        <MetricTile
          label="Actual Expenses & Variance"
          value={formatMoney(periodTotals.spent, currency)}
          delta={`${periodTotals.varianceAmount >= 0 ? "+" : ""}${formatMoney(
            periodTotals.varianceAmount,
            currency
          )} (${periodTotals.variancePct.toFixed(1)}%)`}
          trend={periodTotals.varianceAmount >= 0 ? "up" : "down"}
          subtext={periodTotals.varianceAmount >= 0 ? "Under planned budget" : "Over planned budget"}
        />
        <MetricTile
          label={periodTotals.savings >= 0 ? "Estimated Savings" : "Over Income"}
          value={formatMoney(Math.abs(periodTotals.savings), currency)}
          delta={`${periodTotals.savingsRatePct.toFixed(1)}% savings rate`}
          trend={periodTotals.savings >= 0 ? "up" : "down"}
          subtext={periodTotals.savings >= 0 ? "Income minus actual spend" : "Spend exceeds income"}
        />
      </div>

      <Card
        title="Expense Categories & Plan vs. Actual"
        subtitle="Manage categories, track progress bars, and inspect variance in amount and percentage."
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[11px] uppercase text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 text-right font-semibold">Planned/mo</th>
                <th className="px-4 py-3 text-right font-semibold">Actual/mo</th>
                <th className="px-4 py-3 text-right font-semibold">Variance ({viewMode})</th>
                <th className="px-4 py-3 text-right font-semibold">Progress</th>
                <th className="w-12 px-3 py-3">
                  <span className="sr-only">Remove category</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {budget.categories.map((category) => {
                const v = computeVariance(category.planned * periodScale, category.spent * periodScale);
                const progressPct =
                  category.planned > 0 ? (category.spent / category.planned) * 100 : 0;

                return (
                  <tr key={category.id}>
                    <td className="px-4 py-2">
                      <input
                        aria-label={`${category.name} category name`}
                        value={category.name}
                        onChange={(event) => updateCategory(category.id, "name", event.target.value)}
                        className="w-full max-w-xs bg-transparent py-1 text-sm font-medium text-[var(--text-primary)] outline-none focus:text-[#2563EB]"
                      />
                    </td>
                    {(["planned", "spent"] as const).map((field) => (
                      <td key={field} className="px-4 py-2 text-right">
                        <input
                          aria-label={`${category.name} ${field} amount`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={category[field] || ""}
                          onChange={(event) =>
                            updateCategory(category.id, field, event.target.value)
                          }
                          placeholder="0.00"
                          className="w-28 rounded border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-right font-mono text-xs tabular-nums text-[var(--text-primary)] outline-none focus:border-[#2563EB]"
                        />
                      </td>
                    ))}
                    <td
                      className={`px-4 py-2 text-right font-mono text-xs font-semibold tabular-nums ${
                        v.amount >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                      }`}
                    >
                      {v.amount >= 0 ? "+" : ""}
                      {formatMoney(v.amount, currency)} ({v.pct.toFixed(1)}%)
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="ml-auto w-24">
                        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                          {progressPct.toFixed(0)}%
                        </span>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                          <div
                            className={`h-full ${
                              progressPct > 100 ? "bg-[#DC2626]" : "bg-[#2563EB]"
                            }`}
                            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeCategory(category.id)}
                        aria-label={`Remove ${category.name}`}
                        title="Remove category"
                        className="rounded p-1.5 text-[var(--text-secondary)] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-[var(--border-subtle)] bg-[var(--bg-muted)] text-sm font-semibold text-[var(--text-primary)]">
              <tr>
                <td className="px-4 py-3">Total ({viewMode})</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {formatMoney(periodTotals.planned, currency)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {formatMoney(periodTotals.spent, currency)}
                </td>
                <td
                  className={`px-4 py-3 text-right font-mono tabular-nums ${
                    periodTotals.varianceAmount >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                  }`}
                >
                  {periodTotals.varianceAmount >= 0 ? "+" : ""}
                  {formatMoney(periodTotals.varianceAmount, currency)} (
                  {periodTotals.variancePct.toFixed(1)}%)
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                  {periodTotals.utilizationPct.toFixed(0)}%
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <form onSubmit={addCategory} className="flex gap-2 p-4">
          <input
            aria-label="New budget category"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="Add a category"
            className="min-w-0 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Spending Breakdown" subtitle="Actual expenses by category">
          {chartData.length ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="displaySpent"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={100}
                    paddingAngle={3}
                  >
                    {chartData.map((item, index) => (
                      <Cell key={item.id} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMoney(Number(value) || 0, currency)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-[var(--text-secondary)]">
              Enter actual spending to view your breakdown.
            </p>
          )}
        </Card>

        <Card title="Plan vs Actual" subtitle="Compare planned expenses, actual spend, and savings.">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  {
                    name: `${viewMode === "annual" ? "Annual" : "Monthly"} Totals`,
                    Planned: periodTotals.planned,
                    Spent: periodTotals.spent,
                    Savings: Math.max(0, periodTotals.savings),
                  },
                ]}
                margin={{ top: 12, right: 12, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value) => formatMoney(Number(value) || 0, currency)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Planned" fill="#38bdf8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Spent" fill="#fb7185" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Savings" fill="#34d399" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card
        title="Historical Spending & Savings (Saved Months)"
        subtitle="Built strictly from months saved in your browser budget history."
        noPadding
      >
        {historicalMonths.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-2.5 font-sans">Month</th>
                  <th className="px-4 py-2.5 text-right">Income</th>
                  <th className="px-4 py-2.5 text-right">Planned</th>
                  <th className="px-4 py-2.5 text-right">Actual Spent</th>
                  <th className="px-4 py-2.5 text-right">Net Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {historicalMonths.map((row) => (
                  <tr key={row.month}>
                    <td className="px-4 py-2 font-semibold">{row.month}</td>
                    <td className="px-4 py-2 text-right">{formatMoney(row.income, currency)}</td>
                    <td className="px-4 py-2 text-right">{formatMoney(row.planned, currency)}</td>
                    <td className="px-4 py-2 text-right">{formatMoney(row.spent, currency)}</td>
                    <td
                      className={`px-4 py-2 text-right font-semibold ${
                        row.net >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                      }`}
                    >
                      {formatMoney(row.net, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-4 text-xs text-[var(--text-secondary)]">
            No saved historical months yet. Enter values above to persist a month automatically.
          </p>
        )}
      </Card>
    </div>
  );
}
