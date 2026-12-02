export interface WatchlistRecord {
  id: string;
  symbol: string;
  name: string;
  assetClass: string;
  targetPrice?: number;
  note?: string;
  addedAt: string;
  dataOrigin: "DEMO" | "LIVE_API";
}

export interface BudgetSummaryResponse {
  ok: boolean;
  scope: "personal" | "corporate";
  dataOrigin: string;
  personalBudget: {
    currency: string;
    income: number;
    planned: number;
    spent: number;
    remaining: number;
    savings: number;
  };
  corporateBudget: {
    currency: string;
    monthlyBudget: number;
    monthlyActual: number;
    varianceAmount: number;
    variancePct: number | null;
  };
}

export interface AiQueryResponse {
  ok: boolean;
  agent: string;
  dataOrigin: string;
  generatedAt: string;
  answer: string;
  computedMetrics: Record<string, unknown>;
  citations: { source: string; note: string }[];
  uncertaintyNote: string;
  disclaimer: string;
}

export interface ReportItem {
  id: string;
  title: string;
  category: string;
  summary?: string;
  createdAt: string;
  dataOrigin: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  severity: string;
  isRead: boolean;
  createdAt: string;
}

export async function fetchWatchlist(): Promise<WatchlistRecord[]> {
  const res = await fetch("/api/watchlist", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data.items) ? data.items : [];
}

export async function addWatchlistSymbol(payload: {
  symbol: string;
  name?: string;
  assetClass?: "stock" | "index" | "forex" | "commodity" | "crypto";
  targetPrice?: number;
  note?: string;
}): Promise<WatchlistRecord | null> {
  const res = await fetch("/api/watchlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.item ?? null;
}

export async function deleteWatchlistSymbol(symbol: string): Promise<boolean> {
  const res = await fetch(`/api/watchlist?symbol=${encodeURIComponent(symbol)}`, {
    method: "DELETE",
  });
  return res.ok;
}

export async function fetchBudgets(scope: "personal" | "corporate" = "personal"): Promise<BudgetSummaryResponse | null> {
  const res = await fetch(`/api/budgets?scope=${scope}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export async function runAiAnalysis(payload: {
  agent?:
    | "workspace"
    | "financial_analyst"
    | "investment_researcher"
    | "valuation_analyst"
    | "portfolio_analyst"
    | "fpa_analyst"
    | "report_generator";
  prompt: string;
  context?: Record<string, unknown>;
}): Promise<AiQueryResponse> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("AI orchestration request failed.");
  }
  return res.json();
}

export async function fetchReports(): Promise<ReportItem[]> {
  const res = await fetch("/api/reports", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data.reports) ? data.reports : [];
}

export async function createReport(payload: {
  title: string;
  category: "research" | "portfolio" | "corporate_finance" | "ai_studio";
  summary: string;
}): Promise<ReportItem | null> {
  const res = await fetch("/api/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.report ?? null;
}

export async function fetchNotifications(): Promise<NotificationItem[]> {
  const res = await fetch("/api/notifications", { cache: "no-store" });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data.notifications) ? data.notifications : [];
}
