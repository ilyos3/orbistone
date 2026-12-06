import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyBalanceSheetEquation } from "@/lib/finance/calculationEngine";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adaptDbActualsToCanonical,
  buildNormalizedPeriodStatements,
  type DbCorporateActualRow,
} from "@/lib/financial-data";

export const dynamic = "force-dynamic";

const ForecastRunSchema = z.object({
  companyId: z.string().uuid().optional().nullable(),
  scenarioName: z.string().trim().min(1).max(120).optional(),
  scenarioKind: z.enum(["Base", "Bull", "Bear", "Custom"]).default("Base"),
  periodLabel: z.string().trim().min(1).max(60).default("FY2027"),
  currency: z.enum(["USD", "KRW", "EUR", "GBP"]).default("USD"),
  revenueGrowthPct: z.number().min(-90).max(500).default(12),
  operatingMarginPct: z.number().min(-100).max(95).default(22),
  baseRevenue: z.number().nonnegative().optional(),
  saveModel: z.boolean().default(true),
});

export async function GET() {
  const auth = await getServerAuthContext();
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json({
      ok: true,
      authenticated: false,
      dataOrigin: "EMPTY",
      models: [],
      historicalPeriods: [],
      scenarios: ["Base", "Bull", "Bear", "Custom"],
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const [{ data: savedModels, error: forecastErr }, { data: actualRows }] = await Promise.all([
    supabase
      .from("corporate_forecasts")
      .select("id, owner_user_id, company_id, scenario_name, period_label, revenue, cogs, opex, assumptions, created_at")
      .eq("owner_user_id", auth.userId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("corporate_actuals")
      .select(
        "id, import_batch_id, file_id, statement_type, period_label, line_item, source_amount, scale_multiplier, amount, currency, source_row_number"
      )
      .order("created_at", { ascending: false })
      .limit(5000),
  ]);

  if (forecastErr) {
    return NextResponse.json({ error: `Failed to load forecasts: ${forecastErr.message}` }, { status: 500 });
  }

  const canonical = adaptDbActualsToCanonical((actualRows ?? []) as DbCorporateActualRow[]);
  const historicalPeriods = buildNormalizedPeriodStatements(canonical);

  return NextResponse.json(
    {
      ok: true,
      authenticated: true,
      dataOrigin: (savedModels && savedModels.length > 0) || historicalPeriods.length > 0 ? "UPLOADED_FILE" : "EMPTY",
      models: savedModels ?? [],
      historicalPeriods,
      scenarios: ["Base", "Bull", "Bear", "Custom"],
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await getServerAuthContext();
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      { error: "Sign in to run and save forecasts.", code: "AUTHENTICATION_REQUIRED" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ForecastRunSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid forecast parameters.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: actualRows } = await supabase
    .from("corporate_actuals")
    .select(
      "id, import_batch_id, file_id, statement_type, period_label, line_item, source_amount, scale_multiplier, amount, currency, source_row_number"
    )
    .limit(5000);

  const historicalPeriods = buildNormalizedPeriodStatements(
    adaptDbActualsToCanonical((actualRows ?? []) as DbCorporateActualRow[])
  );

  const latestActual = historicalPeriods[historicalPeriods.length - 1];
  const baseRevenue = d.baseRevenue ?? latestActual?.revenue ?? 0;
  const projectedRevenue = baseRevenue * (1 + d.revenueGrowthPct / 100);
  const cogsRatio = latestActual && latestActual.revenue > 0 ? latestActual.cogs / latestActual.revenue : 0.4;
  const projectedCogs = Math.max(0, projectedRevenue * cogsRatio);
  const projectedOperatingIncome = projectedRevenue * (d.operatingMarginPct / 100);
  const projectedOpex = Math.max(0, projectedRevenue - projectedCogs - projectedOperatingIncome);

  const reconciliation = verifyBalanceSheetEquation({
    period: d.periodLabel,
    revenue: projectedRevenue,
    cogs: projectedCogs,
    opex: projectedOpex,
    depreciation: latestActual?.depreciationAndAmortization ?? 0,
    interestExpense: latestActual?.interestExpense ?? 0,
    taxRatePct: 21,
    capex: latestActual?.capex ?? 0,
    changeInWorkingCapital: 0,
    cash: latestActual?.cash ?? 0,
    accountsReceivable: latestActual?.accountsReceivable ?? 0,
    inventory: latestActual?.inventory ?? 0,
    ppe: latestActual?.nonCurrentAssets ?? 0,
    otherAssets: 0,
    accountsPayable: latestActual?.accountsPayable ?? 0,
    debt: latestActual?.totalDebt ?? 0,
    otherLiabilities: 0,
    shareholdersEquity: latestActual?.equity ?? 0,
  });

  let savedModel = null;
  if (d.saveModel) {
    const scenarioLabel = d.scenarioName ?? d.scenarioKind;
    const { data: inserted, error: insertErr } = await supabase
      .from("corporate_forecasts")
      .insert({
        owner_user_id: auth.userId,
        company_id: d.companyId ?? null,
        scenario_name: scenarioLabel,
        period_label: d.periodLabel,
        revenue: projectedRevenue,
        cogs: projectedCogs,
        opex: projectedOpex,
        assumptions: {
          currency: d.currency,
          scenarioKind: d.scenarioKind,
          revenueGrowthPct: d.revenueGrowthPct,
          operatingMarginPct: d.operatingMarginPct,
          baseRevenue,
        },
      })
      .select("id, owner_user_id, company_id, scenario_name, period_label, revenue, cogs, opex, assumptions, created_at")
      .single();

    if (insertErr) {
      return NextResponse.json({ error: `Failed to save forecast: ${insertErr.message}` }, { status: 500 });
    }
    savedModel = inserted;

    await supabase.from("calculation_runs").insert({
      owner_user_id: auth.userId,
      company_id: d.companyId ?? null,
      run_type: "three_statement_forecast",
      input_summary: {
        scenarioKind: d.scenarioKind,
        periodLabel: d.periodLabel,
        revenueGrowthPct: d.revenueGrowthPct,
        operatingMarginPct: d.operatingMarginPct,
        baseRevenue,
      },
      output_summary: {
        projectedRevenue,
        projectedCogs,
        projectedOpex,
        projectedOperatingIncome,
        reconciliation,
      },
    });

    await supabase.from("financial_audit_log").insert({
      owner_user_id: auth.userId,
      company_id: d.companyId ?? null,
      action: "CREATE_FORECAST",
      entity_type: "corporate_forecasts",
      entity_id: savedModel?.id ?? null,
      details: { scenario_name: scenarioLabel, period_label: d.periodLabel, revenue: projectedRevenue },
    });
  }

  return NextResponse.json({
    ok: true,
    dataOrigin: latestActual ? "UPLOADED_FILE" : "ESTIMATED",
    currency: d.currency,
    scenarioKind: d.scenarioKind,
    baseRevenue,
    projectedRevenue,
    projectedOperatingIncome,
    balanceSheetCheck: reconciliation,
    savedModel,
  });
}
