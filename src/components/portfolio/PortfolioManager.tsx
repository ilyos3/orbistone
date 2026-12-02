"use client";

import { ProvenanceBadge } from "@/components/ui/state-primitives";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MetricTile } from "@/components/ui/MetricTile";
import { DataSourceTag } from "@/components/ui/DataSourceTag";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataTable, type TableColumn } from "@/components/ui/DataTable";
import { computePortfolioSummary } from "@/lib/finance/portfolio";
import type { AssetClass } from "@/types/market";
import type {
  PortfolioLedgerType,
  PortfolioPosition,
  PortfolioTransaction,
  WatchlistItem,
} from "@/types/portfolio";

const INITIAL_POSITIONS: PortfolioPosition[] = [
  {
    id: "act-1",
    ledgerType: "ACTUAL",
    symbol: "AAPL",
    name: "Apple Inc.",
    assetClass: "stock",
    currency: "USD",
    quantity: 100,
    avgCostBasis: 198.5,
    currentPrice: 234.8,
    marketValue: 23480,
    costTotal: 19850,
    unrealizedPnl: 3630,
    unrealizedPnlPct: 18.29,
    weightPct: 48.66,
    sectorOrCategory: "Information Technology",
    dataOrigin: "DEMO",
  },
  {
    id: "act-2",
    ledgerType: "ACTUAL",
    symbol: "JPM",
    name: "JPMorgan Chase & Co.",
    assetClass: "stock",
    currency: "USD",
    quantity: 75,
    avgCostBasis: 212.0,
    currentPrice: 246.4,
    marketValue: 18480,
    costTotal: 15900,
    unrealizedPnl: 2580,
    unrealizedPnlPct: 16.23,
    weightPct: 38.3,
    sectorOrCategory: "Financials",
    dataOrigin: "DEMO",
  },
  {
    id: "sim-1",
    ledgerType: "SIMULATED",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    assetClass: "stock",
    currency: "USD",
    quantity: 120,
    avgCostBasis: 410.0,
    currentPrice: 442.15,
    marketValue: 53058,
    costTotal: 49200,
    unrealizedPnl: 3858,
    unrealizedPnlPct: 7.84,
    weightPct: 49.66,
    sectorOrCategory: "Information Technology",
    dataOrigin: "DEMO",
  },
  {
    id: "sim-2",
    ledgerType: "SIMULATED",
    symbol: "BTC-USD",
    name: "Bitcoin",
    assetClass: "crypto",
    currency: "USD",
    quantity: 0.4,
    avgCostBasis: 78500,
    currentPrice: 94250,
    marketValue: 37700,
    costTotal: 31400,
    unrealizedPnl: 6300,
    unrealizedPnlPct: 20.06,
    weightPct: 35.29,
    sectorOrCategory: "Digital Assets",
    dataOrigin: "DEMO",
  },
];

const INITIAL_TRANSACTIONS: PortfolioTransaction[] = [
  {
    id: "tx-1",
    ledgerType: "ACTUAL",
    timestamp: "2026-10-14",
    symbol: "AAPL",
    side: "BUY",
    quantity: 100,
    price: 198.5,
    fees: 4.5,
    notes: "Core equity allocation",
  },
  {
    id: "tx-2",
    ledgerType: "ACTUAL",
    timestamp: "2026-10-22",
    symbol: "JPM",
    side: "BUY",
    quantity: 75,
    price: 212.0,
    fees: 3.0,
    notes: "Money-center bank position",
  },
  {
    id: "tx-3",
    ledgerType: "SIMULATED",
    timestamp: "2026-11-02",
    symbol: "MSFT",
    side: "BUY",
    quantity: 120,
    price: 410.0,
    notes: "Simulated cloud/AI thesis basket",
  },
  {
    id: "tx-4",
    ledgerType: "SIMULATED",
    timestamp: "2026-11-08",
    symbol: "BTC-USD",
    side: "BUY",
    quantity: 0.4,
    price: 78500,
    notes: "Simulated digital asset sleeve",
  },
];

const INITIAL_WATCHLIST: WatchlistItem[] = [
  {
    symbol: "005930.KS",
    name: "Samsung Electronics Co., Ltd.",
    assetClass: "stock",
    addedAt: "2026-11-10",
    targetPrice: 68000,
    thesisNote: "Memory cycle recovery & foundry roadmap",
  },
  {
    symbol: "XAU/USD",
    name: "Gold Spot (Troy Ounce)",
    assetClass: "commodity",
    addedAt: "2026-11-14",
    targetPrice: 2750,
    thesisNote: "Macro hedge & central bank demand",
  },
];

export function PortfolioManager() {
  useEffect(() => {
    fetch("/api/portfolio", { cache: "no-store" }).catch(() => {});
  }, []);
  const [activeLedger, setActiveLedger] = useState<PortfolioLedgerType>("ACTUAL");
  const [positions, setPositions] = useState<PortfolioPosition[]>(INITIAL_POSITIONS);
  const [transactions, setTransactions] =
    useState<PortfolioTransaction[]>(INITIAL_TRANSACTIONS);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(INITIAL_WATCHLIST);
  const [watchQuotes, setWatchQuotes] = useState<Record<string, { price: number; pct: number }>>({});
  const [quoteStatus, setQuoteStatus] = useState<"loading" | "updated" | "unavailable">("loading");
  const [lastQuoteUpdate, setLastQuoteUpdate] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [symbolInput, setSymbolInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [assetClassInput, setAssetClassInput] = useState<AssetClass>("stock");
  const [qtyInput, setQtyInput] = useState("");
  const [costInput, setCostInput] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [watchSymbol, setWatchSymbol] = useState("");
  const [watchNote, setWatchNote] = useState("");

  const trackedSymbols = [...new Set([
    ...positions.map((position) => position.symbol),
    ...watchlist.map((item) => item.symbol),
  ])].join(",");

  useEffect(() => {
    let cancelled = false;
    const symbols = trackedSymbols.split(",").filter(Boolean);

    const refreshQuotes = async () => {
      const results = await Promise.all(symbols.map(async (symbol) => {
        try {
          const response = await fetch(`/api/markets?quote=${encodeURIComponent(symbol)}`, { cache: "no-store" });
          const result = await response.json();
          const price = result?.quote?.price;
          if (!result?.found || typeof price !== "number" || !Number.isFinite(price)) return null;
          return [symbol, { price, pct: typeof result.quote.pct === "number" ? result.quote.pct : 0 }] as const;
        } catch {
          return null;
        }
      }));

      if (cancelled) return;
      const quotes = Object.fromEntries(results.filter((item): item is NonNullable<typeof item> => item !== null));
      setWatchQuotes(quotes);
      setQuoteStatus(Object.keys(quotes).length ? "updated" : "unavailable");
      if (Object.keys(quotes).length) setLastQuoteUpdate(new Date().toLocaleTimeString());

      setPositions((current) => {
        const repriced = current.map((position) => {
          const quote = quotes[position.symbol];
          if (!quote) return position;
          const marketValue = position.quantity * quote.price;
          const unrealizedPnl = marketValue - position.costTotal;
          return {
            ...position,
            currentPrice: quote.price,
            marketValue,
            unrealizedPnl,
            unrealizedPnlPct: position.costTotal > 0 ? (unrealizedPnl / position.costTotal) * 100 : 0,
            dataOrigin: "DELAYED" as const,
          };
        });

        return repriced.map((position) => {
          const ledgerValue = repriced
            .filter((item) => item.ledgerType === position.ledgerType)
            .reduce((total, item) => total + item.marketValue, position.ledgerType === "ACTUAL" ? 6290 : 16082);
          return { ...position, weightPct: ledgerValue > 0 ? (position.marketValue / ledgerValue) * 100 : 0 };
        });
      });
    };

    void refreshQuotes();
    const timer = window.setInterval(() => void refreshQuotes(), 45_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [trackedSymbols, refreshKey]);

  const ledgerPositions = useMemo(
    () => positions.filter((p) => p.ledgerType === activeLedger),
    [positions, activeLedger]
  );

  const ledgerTransactions = useMemo(
    () => transactions.filter((t) => t.ledgerType === activeLedger),
    [transactions, activeLedger]
  );

  const cashBalance = activeLedger === "ACTUAL" ? 6290 : 16082;

  const summary = useMemo(
    () => computePortfolioSummary(
      activeLedger,
      positions,
      cashBalance,
      ledgerPositions.some((position) => position.dataOrigin === "DELAYED") ? "DELAYED" : "DEMO"
    ),
    [activeLedger, positions, cashBalance, ledgerPositions]
  );

  const handleAddPosition = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanSym = symbolInput.trim().toUpperCase();
    const qty = Number(qtyInput);
    const avgCost = Number(costInput);
    const curPrice = priceInput.trim() ? Number(priceInput) : avgCost;

    if (!cleanSym) {
      setFormError("Ticker symbol is required.");
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      setFormError("Quantity must be greater than 0.");
      return;
    }
    if (!Number.isFinite(avgCost) || avgCost < 0 || !Number.isFinite(curPrice) || curPrice < 0) {
      setFormError("Cost basis and price must be valid non-negative numbers.");
      return;
    }

    const costTotal = qty * avgCost;
    const marketValue = qty * curPrice;
    const unrealizedPnl = marketValue - costTotal;
    const unrealizedPnlPct = costTotal > 0 ? (unrealizedPnl / costTotal) * 100 : 0;

    const newPos: PortfolioPosition = {
      id: `${activeLedger.toLowerCase()}-${Date.now()}`,
      ledgerType: activeLedger,
      symbol: cleanSym,
      name: nameInput.trim() || cleanSym,
      assetClass: assetClassInput,
      currency: "USD",
      quantity: qty,
      avgCostBasis: avgCost,
      currentPrice: curPrice,
      marketValue,
      costTotal,
      unrealizedPnl,
      unrealizedPnlPct,
      weightPct: 0,
      dataOrigin: "DEMO",
    };

    const newTx: PortfolioTransaction = {
      id: `tx-${Date.now()}`,
      ledgerType: activeLedger,
      timestamp: new Date().toISOString().slice(0, 10),
      symbol: cleanSym,
      side: "BUY",
      quantity: qty,
      price: avgCost,
      notes: `Added to ${activeLedger.toLowerCase()} ledger`,
    };

    setPositions((prev) => [newPos, ...prev]);
    setTransactions((prev) => [newTx, ...prev]);
    setSymbolInput("");
    setNameInput("");
    setQtyInput("");
    setCostInput("");
    setPriceInput("");
  };

  const handleAddWatch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = watchSymbol.trim().toUpperCase();
    if (!clean) return;
    setWatchlist((prev) => [
      {
        symbol: clean,
        name: clean,
        assetClass: "stock",
        addedAt: new Date().toISOString().slice(0, 10),
        thesisNote: watchNote.trim() || "Tracked instrument",
      },
      ...prev,
    ]);
    setWatchSymbol("");
    setWatchNote("");
  };

  const positionColumns: TableColumn<PortfolioPosition>[] = [
    {
      key: "symbol",
      header: "Asset",
      render: (row) => (
        <div>
          <span className="font-semibold text-[var(--foreground)]">{row.symbol}</span>
          <span className="block text-xs text-slate-500">{row.name}</span>
        </div>
      ),
    },
    {
      key: "qty",
      header: "Quantity",
      align: "right",
      render: (row) => row.quantity.toLocaleString(),
    },
    {
      key: "cost",
      header: "Avg Cost",
      align: "right",
      render: (row) => `$${row.avgCostBasis.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    },
    {
      key: "price",
      header: "Last Price",
      align: "right",
      render: (row) => `$${row.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    },
    {
      key: "value",
      header: "Market Value",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-[var(--foreground)]">
          ${row.marketValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      key: "pnl",
      header: "Unrealized P&L",
      align: "right",
      render: (row) => {
        const pos = row.unrealizedPnl >= 0;
        return (
          <span className={`font-medium ${pos ? "text-emerald-700" : "text-rose-700"}`}>
            {pos ? "+" : ""}${row.unrealizedPnl.toLocaleString(undefined, { maximumFractionDigits: 0 })} (
            {pos ? "+" : ""}
            {row.unrealizedPnlPct.toFixed(1)}%)
          </span>
        );
      },
    },
    {
      key: "origin",
      header: "Provenance",
      align: "right",
      render: (row) => <DataSourceTag
        origin={row.dataOrigin}
        label={row.dataOrigin === "DELAYED" ? "Delayed Quote" : "Demo"}
      />,
    },
  ];

  const txColumns: TableColumn<PortfolioTransaction>[] = [
    {
      key: "date",
      header: "Date",
      render: (row) => <span className="text-xs text-[var(--muted-foreground)]">{row.timestamp}</span>,
    },
    {
      key: "symbol",
      header: "Symbol",
      render: (row) => <span className="font-semibold text-[var(--foreground)]">{row.symbol}</span>,
    },
    {
      key: "side",
      header: "Side",
      render: (row) => <Badge variant="primary">{row.side}</Badge>,
    },
    {
      key: "qty",
      header: "Qty",
      align: "right",
      render: (row) => row.quantity.toLocaleString(),
    },
    {
      key: "price",
      header: "Price",
      align: "right",
      render: (row) => `$${row.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    },
    {
      key: "notes",
      header: "Notes",
      render: (row) => <span className="text-xs text-slate-500">{row.notes ?? "—"}</span>,
    },
  ];

  return (
    <div className="space-y-6">
<Card
        title="Portfolio Ledger Workspace"
        subtitle="Actual capital and Simulated strategy ledgers are strictly isolated"
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
              title="Refresh quotes"
              aria-label="Refresh quotes"
              className="rounded-md border border-[var(--border)] bg-[var(--muted)] p-2 text-[var(--muted-foreground)] hover:border-sky-500 hover:text-[var(--foreground)]"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveLedger("ACTUAL")}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeLedger === "ACTUAL"
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]"
              }`}
            >
              Actual Portfolio
            </button>
            <button
              type="button"
              onClick={() => setActiveLedger("SIMULATED")}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeLedger === "SIMULATED"
                  ? "border-indigo-700 bg-indigo-700 text-white"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]"
              }`}
            >
              Simulated Portfolio
            </button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Badge variant={activeLedger === "ACTUAL" ? "positive" : "simulated"}>
              {activeLedger === "ACTUAL" ? "ACTUAL LEDGER" : "SIMULATED SANDBOX"}
            </Badge>
            <span className="text-[var(--muted-foreground)]">
              {activeLedger === "ACTUAL"
                ? "Tracks executed holdings, cost basis, and live/demo valuations."
                : "Tracks paper-traded allocations and strategy experiments without mixing actual capital."}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">
              {quoteStatus === "loading"
                ? "Updating quotes..."
                : quoteStatus === "updated"
                  ? `Quotes updated ${lastQuoteUpdate ?? "just now"} · refreshes every 45 sec`
                  : "Live quotes unavailable · showing saved/demo prices"}
            </span>
            <DataSourceTag origin={summary.dataOrigin} label={summary.dataOrigin === "DELAYED" ? "Delayed Quotes" : "Demo Ledger"} />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="Total Portfolio Value"
          value={`$${summary.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          subtext={`Cash: $${summary.cashBalance.toLocaleString()}`}
          badge={
            <DataSourceTag
              origin={summary.dataOrigin}
              label={summary.dataOrigin === "DELAYED" ? "Delayed Quote" : "Demo"}
            />
          }
        />
        <MetricTile
          label="Total Unrealized P&L"
          value={`${summary.totalPnl >= 0 ? "+" : ""}$${summary.totalPnl.toLocaleString(
            undefined,
            { maximumFractionDigits: 0 }
          )}`}
          delta={`${summary.totalPnlPct >= 0 ? "+" : ""}${summary.totalPnlPct.toFixed(2)}%`}
          trend={summary.totalPnl >= 0 ? "up" : "down"}
          subtext={`Cost Basis: $${summary.totalCost.toLocaleString()}`}
        />
        <MetricTile
          label="Active Positions"
          value={String(summary.positionCount)}
          subtext={`${activeLedger} ledger count`}
        />
        <MetricTile
          label="Largest Holding"
          value={summary.topHoldingSymbol ?? "—"}
          subtext={
            typeof summary.topHoldingWeightPct === "number"
              ? `${summary.topHoldingWeightPct.toFixed(1)}% of total value`
              : "No holdings"
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title={`Add to ${activeLedger === "ACTUAL" ? "Actual" : "Simulated"} Ledger`}
          subtitle="Record a new position entry in the active ledger"
        >
          <form onSubmit={handleAddPosition} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-[var(--foreground)]">Ticker Symbol *</label>
              <input
                type="text"
                value={symbolInput}
                onChange={(e) => setSymbolInput(e.target.value)}
                placeholder="e.g. NVDA"
                className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-[var(--foreground)]">Asset Name</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. NVIDIA Corporation"
                className="mt-1 w-full rounded-lg border border-[var(--border)] px-3 py-2 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-[var(--foreground)]">Asset Class</label>
              <select
                value={assetClassInput}
                onChange={(e) => setAssetClassInput(e.target.value as AssetClass)}
                className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
              >
                <option value="stock">Stock</option>
                <option value="index">Index</option>
                <option value="forex">Forex</option>
                <option value="commodity">Commodity</option>
                <option value="crypto">Crypto</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-medium text-[var(--foreground)]">Quantity *</label>
                <input
                  type="number"
                  step="any"
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  placeholder="10"
                  className="mt-1 w-full rounded-lg border border-[var(--border)] px-2.5 py-2 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--foreground)]">Avg Cost *</label>
                <input
                  type="number"
                  step="any"
                  value={costInput}
                  onChange={(e) => setCostInput(e.target.value)}
                  placeholder="120.00"
                  className="mt-1 w-full rounded-lg border border-[var(--border)] px-2.5 py-2 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-[var(--foreground)]">Last Price</label>
                <input
                  type="number"
                  step="any"
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  placeholder="138.00"
                  className="mt-1 w-full rounded-lg border border-[var(--border)] px-2.5 py-2 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {formError ? (
              <p className="rounded-md bg-rose-50 px-3 py-2 font-medium text-rose-700">
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--muted)] px-4 py-2.5 font-semibold text-[var(--foreground)] hover:bg-[var(--muted)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Position to {activeLedger}
            </button>
          </form>
        </Card>

        <Card
          title={`${activeLedger === "ACTUAL" ? "Actual" : "Simulated"} Holdings`}
          subtitle="Positions & unrealized performance"
          noPadding
          className="lg:col-span-2"
        >
          {ledgerPositions.length === 0 ? (
            <EmptyState
              title="No positions in this ledger"
              description="Use the position form on the left to record a holding."
            />
          ) : (
            <DataTable
              columns={positionColumns}
              rows={ledgerPositions}
              rowKey={(row) => row.id}
            />
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title="Transaction Ledger"
          subtitle={`Recorded entries for ${activeLedger} portfolio`}
          noPadding
          className="lg:col-span-2"
        >
          <DataTable
            columns={txColumns}
            rows={ledgerTransactions}
            rowKey={(row) => row.id}
            emptyMessage="No transactions recorded for this ledger."
          />
        </Card>

        <Card title="Watchlist" subtitle="Target prices & thesis notes">
          <form onSubmit={handleAddWatch} className="mb-4 flex gap-2 text-xs">
            <input
              type="text"
              value={watchSymbol}
              onChange={(e) => setWatchSymbol(e.target.value)}
              placeholder="Ticker..."
              className="w-24 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
            />
            <input
              type="text"
              value={watchNote}
              onChange={(e) => setWatchNote(e.target.value)}
              placeholder="Thesis note..."
              className="min-w-0 flex-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[var(--foreground)] focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
            >
              Track
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {watchlist.map((item) => (
              <div key={item.symbol} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--foreground)]">
                    {item.symbol}
                  </span>
                  <span className="text-right text-[11px] font-medium text-[var(--muted-foreground)]">
                    {watchQuotes[item.symbol] ? `$${watchQuotes[item.symbol].price.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "Quote unavailable"}
                    {item.targetPrice ? <span className="block text-slate-500">Target: {item.targetPrice.toLocaleString()}</span> : null}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {item.thesisNote ?? item.name}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
