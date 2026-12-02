import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthContext } from "@/lib/server/authGuard";

export const dynamic = "force-dynamic";

interface WatchlistEntryRecord {
  id: string;
  symbol: string;
  name: string;
  assetClass: string;
  targetPrice?: number;
  note?: string;
  addedAt: string;
  dataOrigin: "DEMO" | "LIVE_API";
}

const DEFAULT_WATCHLIST: WatchlistEntryRecord[] = [
  {
    id: "wl-aapl",
    symbol: "AAPL",
    name: "Apple Inc.",
    assetClass: "stock",
    targetPrice: 250,
    note: "Services mix & installed base tracking",
    addedAt: "2026-12-01T00:00:00.000Z",
    dataOrigin: "DEMO",
  },
  {
    id: "wl-msft",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    assetClass: "stock",
    targetPrice: 480,
    note: "Cloud & enterprise workflow adoption",
    addedAt: "2026-12-01T00:00:00.000Z",
    dataOrigin: "DEMO",
  },
  {
    id: "wl-ks11",
    symbol: "^KS11",
    name: "KOSPI Composite",
    assetClass: "index",
    note: "South Korea benchmark index",
    addedAt: "2026-12-01T00:00:00.000Z",
    dataOrigin: "DEMO",
  },
];

const AddWatchlistSchema = z.object({
  symbol: z.string().trim().min(1).max(32),
  name: z.string().trim().min(1).max(120).optional(),
  assetClass: z.enum(["stock", "index", "forex", "commodity", "crypto"]).default("stock"),
  targetPrice: z.number().positive().optional(),
  note: z.string().max(300).optional(),
});

export async function GET() {
  const auth = await getServerAuthContext();
  return NextResponse.json({
    ok: true,
    authenticated: auth.authenticated,
    persistenceMode: auth.supabaseConfigured && auth.authenticated ? "SUPABASE_READY" : "DEMO_SEED",
    dataOrigin: "DEMO",
    items: DEFAULT_WATCHLIST,
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = AddWatchlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid watchlist payload.", details: parsed.error.flatten() }, { status: 400 });
  }

  const sym = parsed.data.symbol.toUpperCase();
  const item: WatchlistEntryRecord = {
    id: `wl-${sym.toLowerCase()}-${Date.now()}`,
    symbol: sym,
    name: parsed.data.name || sym,
    assetClass: parsed.data.assetClass,
    targetPrice: parsed.data.targetPrice,
    note: parsed.data.note,
    addedAt: new Date().toISOString(),
    dataOrigin: "DEMO",
  };

  return NextResponse.json({
    ok: true,
    dataOrigin: "DEMO",
    persistenceNote: "Validated on server; connect Supabase credentials to persist across sessions.",
    item,
  }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const symbol = req.nextUrl.searchParams.get("symbol")?.trim().toUpperCase();
  if (!symbol) {
    return NextResponse.json({ error: "Query parameter 'symbol' is required." }, { status: 400 });
  }
  return NextResponse.json({ ok: true, removedSymbol: symbol });
}
