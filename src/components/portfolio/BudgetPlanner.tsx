"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Plus, Trash2 } from "lucide-react";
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

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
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
      ? parsed as Record<string, MonthlyBudget>
      : {};
  } catch {
    return {};
  }
}

export function BudgetPlanner() {
  const [month, setMonth] = useState(currentMonth);
  const storedBudgets = useSyncExternalStore(
    subscribeToBudget,
    getBudgetSnapshot,
    getServerBudgetSnapshot
  );
  const budgets = useMemo(() => parseBudgets(storedBudgets), [storedBudgets]);
  const [newCategory, setNewCategory] = useState("");

  const budget = budgets[month] ?? makeDefaultBudget();
  const totalPlanned = budget.categories.reduce((total, category) => total + category.planned, 0);
  const totalSpent = budget.categories.reduce((total, category) => total + category.spent, 0);
  const savings = budget.income - totalSpent;
  const savingsRate = budget.income > 0 ? (savings / budget.income) * 100 : 0;
  const chartData = useMemo(
    () => budget.categories.filter((category) => category.spent > 0),
    [budget.categories]
  );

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
        const amount = Math.max(0, Number(value) || 0);
        return { ...category, [field]: amount };
      }),
    }));
  }

  function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newCategory.trim();
    if (!name) return;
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

  return (
    <div className="min-w-0 space-y-6 overflow-x-clip">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Portfolio · Planning</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">Monthly Budget Planner</h1>
          <p className="mt-1 text-sm text-slate-400">Track income, planned costs, actual spending, and monthly savings.</p>
        </div>
        <label className="text-xs font-medium text-slate-300">
          Month
          <input
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value || currentMonth())}
            className="mt-1 block rounded-md border border-slate-700 bg-[#091227] px-3 py-2 text-sm text-white"
          />
        </label>
      </div>

      <Card title="Monthly Income" subtitle="Enter your take-home income for this month.">
        <label className="block max-w-xs text-xs font-medium text-slate-300">
          Income (USD)
          <div className="mt-1 flex items-center rounded-md border border-slate-700 bg-[#060e21] px-3 focus-within:border-sky-500">
            <span className="text-slate-500">$</span>
            <input
              aria-label="Monthly income in USD"
              type="number"
              min="0"
              step="0.01"
              value={budget.income || ""}
              onChange={(event) => updateMonth((current) => ({ ...current, income: Math.max(0, Number(event.target.value) || 0) }))}
              placeholder="0.00"
              className="w-full bg-transparent px-2 py-2 text-sm text-white outline-none"
            />
          </div>
        </label>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile label="Monthly Income" value={formatCurrency(budget.income)} subtext="Take-home income" />
        <MetricTile label="Planned Costs" value={formatCurrency(totalPlanned)} subtext="Budgeted categories" />
        <MetricTile label="Total Spent" value={formatCurrency(totalSpent)} subtext="Actual costs entered" />
        <MetricTile
          label={savings >= 0 ? "Estimated Savings" : "Over Income"}
          value={formatCurrency(Math.abs(savings))}
          delta={`${savingsRate.toFixed(1)}% of income`}
          trend={savings >= 0 ? "up" : "down"}
          subtext={savings >= 0 ? "Income minus spending" : "Spending exceeds income"}
        />
      </div>

      <Card title="Monthly Costs" subtitle="Set a plan and update actual spending as the month progresses." noPadding>
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="border-b border-slate-800 bg-[#060e21] text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 text-right font-semibold">Planned (USD)</th>
                <th className="px-4 py-3 text-right font-semibold">Spent (USD)</th>
                <th className="w-12 px-3 py-3"><span className="sr-only">Remove category</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {budget.categories.map((category) => (
                <tr key={category.id}>
                  <td className="px-4 py-2">
                    <input
                      aria-label={`${category.name} category name`}
                      value={category.name}
                      onChange={(event) => updateCategory(category.id, "name", event.target.value)}
                      className="w-full max-w-xs bg-transparent py-1 text-sm text-white outline-none focus:text-sky-300"
                    />
                  </td>
                  {(["planned", "spent"] as const).map((field) => (
                    <td key={field} className="px-4 py-2 text-right">
                      <div className="ml-auto flex max-w-36 items-center justify-end rounded border border-slate-800 bg-[#060e21] px-2 focus-within:border-sky-500">
                        <span className="text-xs text-slate-500">$</span>
                        <input
                          aria-label={`${category.name} ${field} amount`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={category[field] || ""}
                          onChange={(event) => updateCategory(category.id, field, event.target.value)}
                          placeholder="0.00"
                          className="w-full bg-transparent py-1.5 pl-1 text-right text-sm tabular-nums text-white outline-none"
                        />
                      </div>
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeCategory(category.id)}
                      aria-label={`Remove ${category.name}`}
                      title="Remove category"
                      className="rounded p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-700 bg-[#060e21] text-sm font-semibold text-white">
              <tr>
                <td className="px-4 py-3">Total</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(totalPlanned)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(totalSpent)}</td>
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
            className="min-w-0 flex-1 rounded-md border border-slate-700 bg-[#060e21] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500">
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
                  <Pie data={chartData} dataKey="spent" nameKey="name" innerRadius={62} outerRadius={100} paddingAngle={3}>
                    {chartData.map((item, index) => <Cell key={item.id} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value) || 0)} contentStyle={{ background: "#091227", border: "1px solid #334155", borderRadius: 6, color: "#f8fafc" }} />
                  <Legend formatter={(value) => <span className="text-xs text-slate-300">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="py-16 text-center text-sm text-slate-500">Enter spending to see your breakdown.</p>}
        </Card>
        <Card title="Plan vs Actual" subtitle="Compare budgeted costs with spending and remaining income.">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: "Monthly totals", Planned: totalPlanned, Spent: totalSpent, Savings: Math.max(0, savings) }]} margin={{ top: 12, right: 12, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={{ stroke: "#334155" }} tickLine={false} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value: number) => `$${value.toLocaleString()}`} />
                <Tooltip formatter={(value) => formatCurrency(Number(value) || 0)} contentStyle={{ background: "#091227", border: "1px solid #334155", borderRadius: 6, color: "#f8fafc" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Planned" fill="#38bdf8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Spent" fill="#fb7185" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Savings" fill="#34d399" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}