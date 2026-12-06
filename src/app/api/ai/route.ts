import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateFundamentalMetrics } from "@/lib/finance/calculationEngine";
import { runDcfValuation } from "@/lib/finance/dcf";
import { calculateWacc } from "@/lib/finance/wacc";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const AiRequestSchema = z.object({
  agent: z
    .enum([
      "workspace",
      "financial_analyst",
      "investment_researcher",
      "valuation_analyst",
      "portfolio_analyst",
      "fpa_analyst",
      "report_generator",
    ])
    .default("financial_analyst"),
  prompt: z.string().min(1).max(4000),
  context: z
    .object({
      symbol: z.string().optional(),
      companyId: z.string().uuid().optional().nullable(),
      dcfInputs: z
        .object({
          baseFreeCashFlow: z.number(),
          growthRatesPct: z.array(z.number()).min(1).max(15),
          projectionYears: z.number().min(1).max(15),
          discountRateWaccPct: z.number(),
          terminalMethod: z.enum(["PERPETUITY", "EXIT_MULTIPLE"]),
          terminalGrowthRatePct: z.number(),
          exitEvToEbitdaMultiple: z.number(),
          netDebt: z.number(),
          cashAndEquivalents: z.number(),
          sharesOutstanding: z.number(),
          currentSharePrice: z.number().optional(),
        })
        .optional(),
      waccInputs: z
        .object({
          equityValue: z.number(),
          debtValue: z.number(),
          riskFreeRatePct: z.number(),
          beta: z.number(),
          equityRiskPremiumPct: z.number(),
          preTaxCostOfDebtPct: z.number(),
          effectiveTaxRatePct: z.number(),
          sizeOrCountryRiskPremiumPct: z.number().optional(),
        })
        .optional(),
      fundamentals: z
        .object({
          revenue: z.number().optional(),
          priorRevenue: z.number().optional(),
          grossProfit: z.number().optional(),
          operatingIncome: z.number().optional(),
          netIncome: z.number().optional(),
          totalAssets: z.number().optional(),
          totalEquity: z.number().optional(),
          totalDebt: z.number().optional(),
          cashAndEquivalents: z.number().optional(),
          operatingCashFlow: z.number().optional(),
          capex: z.number().optional(),
        })
        .optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = AiRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { agent, prompt, context } = parsed.data;
  const computedMetrics: Record<string, unknown> = {};
  const citations: { source: string; note: string }[] = [
    {
      source: "ORBISTONE Calculation Engine (src/lib/finance)",
      note: "All quantitative outputs are computed deterministically from provided inputs; AI does not invent financial numbers.",
    },
  ];

  if (context?.waccInputs) {
    computedMetrics.wacc = calculateWacc(context.waccInputs);
  }
  if (context?.dcfInputs) {
    computedMetrics.dcf = runDcfValuation(context.dcfInputs);
  }
  if (context?.fundamentals) {
    computedMetrics.fundamentals = calculateFundamentalMetrics(context.fundamentals);
  }

  const hasVerifiedInputs = Object.keys(computedMetrics).length > 0;

  if (hasVerifiedInputs) {
    try {
      const auth = await getServerAuthContext();
      if (auth.authenticated && auth.userId) {
        const supabase = await createSupabaseServerClient();
        if (supabase) {
          const companyId = context?.companyId ?? null;
          const { data: runRow } = await supabase
            .from("calculation_runs")
            .insert({
              owner_user_id: auth.userId,
              company_id: companyId,
              run_type: `ai_${agent}`,
              input_summary: {
                symbol: context?.symbol ?? null,
                promptPreview: prompt.slice(0, 200),
              },
              output_summary: computedMetrics,
            })
            .select("id")
            .single();

          await supabase.from("financial_audit_log").insert({
            owner_user_id: auth.userId,
            company_id: companyId,
            action: "AI_CALCULATION_RUN",
            entity_type: "calculation_runs",
            entity_id: runRow?.id ?? null,
            details: { agent, symbol: context?.symbol ?? null },
          });
        }
      }
    } catch {
      // Non-blocking audit logging
    }
  }

  const uncertaintyNote = hasVerifiedInputs
    ? "Outputs depend on user-supplied assumptions, historical accuracy, and market regimes; verify primary filings before decision-making."
    : "No structured financial dataset or calculation payload was attached to this request; only general methodological guidance is provided without inventing company figures.";

  const responseText = hasVerifiedInputs
    ? `[${agent}] Completed verified deterministic calculations for your request ("${prompt.slice(0, 140)}"). Review the computed metrics payload for exact figures and assumptions.`
    : `[${agent}] Ready to analyze "${prompt.slice(0, 140)}". Attach verified financial statement figures, portfolio holdings, or valuation assumptions to run deterministic calculations.`;

  return NextResponse.json({
    ok: true,
    agent,
    dataOrigin: hasVerifiedInputs ? "ESTIMATED" : "UNAVAILABLE",
    generatedAt: new Date().toISOString(),
    answer: responseText,
    computedMetrics,
    citations,
    uncertaintyNote,
    disclaimer:
      "ORBISTONE provides financial analytics and workflow tools for informational purposes only, not regulated investment, tax, or legal advice.",
  });
}
