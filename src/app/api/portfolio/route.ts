import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { computePortfolioSummary } from "@/lib/finance/portfolio";
import type { PortfolioLedgerType, PortfolioPosition } from "@/types/portfolio";

const DEMO_POSITIONS: PortfolioPosition[] = [
  {
    id: "act-aapl",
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
    id: "act-jpm",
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
    id: "sim-msft",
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
    id: "sim-btc",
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

const CreatePositionSchema = z.object({
  ledgerType: z.enum(["ACTUAL", "SIMULATED"]),
  symbol: z.string().trim().min(1).max(24),
  name: z.string().trim().min(1).max(120).optional(),
  assetClass: z
    .enum(["stock", "index", "forex", "commodity", "crypto"])
    .default("stock"),
  currency: z.string().trim().min(1).max(10).default("USD"),
  quantity: z.number().positive(),
  avgCostBasis: z.number().nonnegative(),
  currentPrice: z.number().nonnegative().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ledgerParam = searchParams.get("ledger")?.toUpperCase();
  const ledgerType: PortfolioLedgerType =
    ledgerParam === "SIMULATED" ? "SIMULATED" : "ACTUAL";

  const positions = DEMO_POSITIONS.filter((p) => p.ledgerType === ledgerType);
  const cashBalance = ledgerType === "ACTUAL" ? 6290 : 16082;
  const summary = computePortfolioSummary(
    ledgerType,
    positions,
    cashBalance,
    "DEMO"
  );

  return NextResponse.json({
    dataOrigin: "DEMO",
    ledgerType,
    summary,
    positions,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = CreatePositionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid position payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { ledgerType, symbol, name, assetClass, currency, quantity, avgCostBasis } =
      parsed.data;
    const currentPrice = parsed.data.currentPrice ?? avgCostBasis;
    const costTotal = quantity * avgCostBasis;
    const marketValue = quantity * currentPrice;
    const unrealizedPnl = marketValue - costTotal;
    const unrealizedPnlPct = costTotal > 0 ? (unrealizedPnl / costTotal) * 100 : 0;

    const created: PortfolioPosition = {
      id: `${ledgerType.toLowerCase()}-${symbol.toLowerCase()}-${Date.now()}`,
      ledgerType,
      symbol: symbol.toUpperCase(),
      name: name ?? symbol.toUpperCase(),
      assetClass,
      currency,
      quantity,
      avgCostBasis,
      currentPrice,
      marketValue,
      costTotal,
      unrealizedPnl,
      unrealizedPnlPct,
      weightPct: 0,
      dataOrigin: "DEMO",
    };

    return NextResponse.json(
      {
        dataOrigin: "DEMO",
        position: created,
        note: "Demo response; connect Supabase persistence for durable storage.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body" },
      { status: 400 }
    );
  }
}
