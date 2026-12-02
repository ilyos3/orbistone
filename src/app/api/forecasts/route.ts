import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyBalanceSheetEquation } from "@/lib/finance/calculationEngine";

export const dynamic = "force-dynamic";

const ForecastRunSchema = z.object({
  modelName: z.string().trim().min(1).max(120).default("Base Three-Statement Forecast"),
  currency: z.enum(["USD", "KRW", "EUR"]).default("USD"),
  scenarioKind: z.enum(["Base", "Bull", "Bear", "Custom"]).default("Base"),
  revenueGrowthPct: z.number().min(-90).max(500).default(12),
  operatingMarginPct: z.number().min(-100).max(95).default(22),
  baseRevenue: z.number().positive().default(1200000),
  balanceCheck: z
    .object({
      period: z.string().default("FY2026E"),
      cash: z.number().default(350000),
      accountsReceivable: z.number().default(180000),
      inventory: z.number().default(90000),
      ppe: z.number().default(600000),
      otherAssets: z.number().default(30000),
      accountsPayable: z.number().default(120000),
      debt: z.number().default(250000),
      otherLiabilities: z.number().default(80000),
      shareholdersEquity: z.number().default(800000),
    })
    .optional(),
});

export async function GET() {
  return NextResponse.json({
    ok: true,
    dataOrigin: "DEMO",
    scenarios: ["Base", "Bull", "Bear", "Custom"],
    note: "Deterministic corporate forecasting endpoint; connect Supabase to persist saved forecast versions.",
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ForecastRunSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid forecast parameters.", details: parsed.error.flatten() }, { status: 400 });
  }

  const d = parsed.data;
  const projectedRevenue = d.baseRevenue * (1 + d.revenueGrowthPct / 100);
  const projectedOperatingIncome = projectedRevenue * (d.operatingMarginPct / 100);

  const bc = d.balanceCheck ?? {
    period: "FY2026E",
    cash: 350000,
    accountsReceivable: 180000,
    inventory: 90000,
    ppe: 600000,
    otherAssets: 30000,
    accountsPayable: 120000,
    debt: 250000,
    otherLiabilities: 80000,
    shareholdersEquity: 800000,
  };

  const reconciliation = verifyBalanceSheetEquation({
    revenue: projectedRevenue,
    cogs: projectedRevenue * 0.45,
    opex: Math.max(0, projectedRevenue * 0.45 - projectedOperatingIncome),
    depreciation: 50000,
    interestExpense: 15000,
    taxRatePct: 21,
    capex: 60000,
    changeInWorkingCapital: 15000,
    ...bc,
  });

  return NextResponse.json({
    ok: true,
    dataOrigin: "ESTIMATED",
    modelName: d.modelName,
    currency: d.currency,
    scenarioKind: d.scenarioKind,
    projectedRevenue,
    projectedOperatingIncome,
    balanceSheetCheck: reconciliation,
  });
}
